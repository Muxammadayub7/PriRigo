import { createServer } from 'node:http'
import fs from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const dataDir = path.join(rootDir, 'server', 'data')
const dataFile = path.join(dataDir, 'state.json')
const envFile = path.join(rootDir, '.env')

function loadEnvFile() {
  if (!fs.existsSync(envFile)) {
    return
  }

  const raw = fs.readFileSync(envFile, 'utf8')

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()

    if (!trimmed || trimmed.startsWith('#')) {
      continue
    }

    const separatorIndex = trimmed.indexOf('=')

    if (separatorIndex === -1) {
      continue
    }

    const key = trimmed.slice(0, separatorIndex).trim()
    const value = trimmed.slice(separatorIndex + 1).trim()

    if (!process.env[key]) {
      process.env[key] = value
    }
  }
}

loadEnvFile()

const PORT = Number(process.env.PORT ?? 8787)
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? ''
const PEXELS_API_KEY = process.env.PEXELS_API_KEY ?? ''
const OTP_TTL_MS = 5 * 60 * 1000
const LINK_TTL_MS = 15 * 60 * 1000
const POLL_INTERVAL_MS = 2500
const TELEGRAM_TIMEOUT_MS = 15000
const IMAGE_TIMEOUT_MS = 10000

const state = {
  botUsername: process.env.TELEGRAM_BOT_USERNAME ?? '',
  telegramOffset: 0,
  phoneLinks: {},
  pendingLinks: {},
  otpSessions: {},
}

let isPolling = false
let lastTelegramError = ''
let lastTelegramOkAt = 0
const pexelsCache = new Map()

function json(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  })
  res.end(JSON.stringify(payload))
}

function normalizePhone(phone) {
  const digits = String(phone ?? '').replace(/[^\d+]/g, '')

  if (!digits) {
    return ''
  }

  if (digits.startsWith('+')) {
    return `+${digits.slice(1).replace(/\D/g, '')}`
  }

  return `+${digits.replace(/\D/g, '')}`
}

async function ensureStorage() {
  await mkdir(dataDir, { recursive: true })

  try {
    const raw = await readFile(dataFile, 'utf8')
    const parsed = JSON.parse(raw)
    Object.assign(state, parsed)
  } catch {
    await persistState()
  }
}

async function persistState() {
  await mkdir(dataDir, { recursive: true })
  await writeFile(dataFile, JSON.stringify(state, null, 2))
}

function cleanExpiredState() {
  const now = Date.now()

  for (const [token, link] of Object.entries(state.pendingLinks)) {
    if (link.expiresAt < now || link.linkedAt) {
      delete state.pendingLinks[token]
    }
  }

  for (const [phone, session] of Object.entries(state.otpSessions)) {
    if (session.expiresAt < now) {
      delete state.otpSessions[phone]
    }
  }
}

async function telegramRequest(method, payload = {}) {
  if (!BOT_TOKEN) {
    throw new Error('TELEGRAM_BOT_TOKEN is missing')
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS)
  let response

  try {
    response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
  } catch (error) {
    const cause = error?.cause?.message ? `: ${error.cause.message}` : ''
    const reason = error?.name === 'AbortError' ? `timeout after ${TELEGRAM_TIMEOUT_MS}ms` : error.message
    throw new Error(`Telegram bilan ulanib bo'lmadi (${reason}${cause})`)
  } finally {
    clearTimeout(timeoutId)
  }

  let data

  try {
    data = await response.json()
  } catch {
    throw new Error(`Telegram noto'g'ri javob qaytardi (${response.status})`)
  }

  if (!data.ok) {
    throw new Error(data.description || 'Telegram API request failed')
  }

  lastTelegramError = ''
  lastTelegramOkAt = Date.now()

  return data.result
}

async function resolveBotUsername() {
  if (state.botUsername) {
    return state.botUsername
  }

  const me = await telegramRequest('getMe')
  state.botUsername = me.username ?? ''
  await persistState()
  return state.botUsername
}

async function sendTelegramMessage(chatId, text) {
  await telegramRequest('sendMessage', {
    chat_id: chatId,
    text,
  })
}

function createOtp(phone) {
  const code = String(Math.floor(100000 + Math.random() * 900000))

  state.otpSessions[phone] = {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
  }

  return code
}

async function sendOtpToPhone(phone) {
  const link = state.phoneLinks[phone]

  if (!link?.chatId) {
    throw new Error('Telegram bot is not linked to this phone number')
  }

  const code = createOtp(phone)

  await sendTelegramMessage(
    link.chatId,
    `ProRig tasdiqlash kodi: ${code}\nKod 5 daqiqa davomida amal qiladi.`,
  )

  await persistState()

  return {
    status: 'otp_sent',
    phone,
    expiresIn: OTP_TTL_MS / 1000,
  }
}

async function startLogin(phone) {
  cleanExpiredState()

  if (state.phoneLinks[phone]?.chatId) {
    return sendOtpToPhone(phone)
  }

  const token = crypto.randomBytes(16).toString('hex')
  const botUsername = await resolveBotUsername()

  state.pendingLinks[token] = {
    phone,
    expiresAt: Date.now() + LINK_TTL_MS,
  }

  await persistState()

  return {
    status: 'link_required',
    phone,
    token,
    botUrl: botUsername ? `https://t.me/${botUsername}?start=link_${token}` : '',
  }
}

async function handleTelegramLink(text, chatId) {
  if (!text.startsWith('/start link_')) {
    return
  }

  const token = text.replace('/start link_', '').trim()
  const pendingLink = state.pendingLinks[token]

  if (!pendingLink || pendingLink.expiresAt < Date.now()) {
    await sendTelegramMessage(chatId, "Link muddati tugagan. Saytdan qayta urinib ko'ring.")
    return
  }

  state.phoneLinks[pendingLink.phone] = {
    chatId,
    linkedAt: Date.now(),
  }

  state.pendingLinks[token] = {
    ...pendingLink,
    linkedAt: Date.now(),
  }

  await persistState()

  await sendTelegramMessage(
    chatId,
    `Telefon raqamingiz muvaffaqiyatli ulandi: ${pendingLink.phone}\nEndi saytga qaytib kod yuborishni davom ettiring.`,
  )
}

async function pollTelegram() {
  if (!BOT_TOKEN || isPolling) {
    return
  }

  isPolling = true

  try {
    const updates = await telegramRequest('getUpdates', {
      offset: state.telegramOffset + 1,
      timeout: 0,
      allowed_updates: ['message'],
    })

    for (const update of updates) {
      state.telegramOffset = update.update_id
      const message = update.message

      if (message?.text && message.chat?.id) {
        await handleTelegramLink(message.text, message.chat.id)
      }
    }

    if (updates.length > 0) {
      await persistState()
    }
  } catch (error) {
    lastTelegramError = error.message
    console.error('[telegram-poll]', error.message)
  } finally {
    isPolling = false
  }
}

async function prepareTelegramPolling() {
  await telegramRequest('deleteWebhook', { drop_pending_updates: false })
}

async function pexelsRequest(query) {
  if (!PEXELS_API_KEY) {
    throw new Error('PEXELS_API_KEY is missing')
  }

  const cacheKey = String(query ?? '').trim().toLowerCase()

  if (pexelsCache.has(cacheKey)) {
    return pexelsCache.get(cacheKey)
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), IMAGE_TIMEOUT_MS)

  try {
    const requestUrl = new URL('https://api.pexels.com/v1/search')
    requestUrl.searchParams.set('query', cacheKey)
    requestUrl.searchParams.set('per_page', '1')
    requestUrl.searchParams.set('orientation', 'square')

    const response = await fetch(requestUrl, {
      headers: {
        Authorization: PEXELS_API_KEY,
      },
      signal: controller.signal,
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.error || data?.message || `Pexels error (${response.status})`)
    }

    const imageUrl = data?.photos?.[0]?.src?.large2x ?? ''
    pexelsCache.set(cacheKey, imageUrl)
    return imageUrl
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(`Pexels timeout after ${IMAGE_TIMEOUT_MS}ms`)
    }

    throw new Error(error.message || 'Pexels request failed')
  } finally {
    clearTimeout(timeoutId)
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''

    req.on('data', (chunk) => {
      body += chunk
    })

    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch (error) {
        reject(error)
      }
    })

    req.on('error', reject)
  })
}

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    return json(res, 200, { ok: true })
  }

  cleanExpiredState()

  if (req.method === 'GET' && req.url === '/api/health') {
    return json(res, 200, {
      ok: true,
      botConfigured: Boolean(BOT_TOKEN),
      imageApiConfigured: Boolean(PEXELS_API_KEY),
      botUsername: state.botUsername,
      telegramReachable: Boolean(lastTelegramOkAt),
      lastTelegramOkAt,
      lastTelegramError,
    })
  }

  if (req.method === 'POST' && req.url === '/api/auth/telegram/start') {
    try {
      const body = await readBody(req)
      const phone = normalizePhone(body.phone)

      if (phone.length < 10) {
        return json(res, 400, { error: "Telefon raqami noto'g'ri." })
      }

      const result = await startLogin(phone)
      return json(res, 200, result)
    } catch (error) {
      return json(res, 500, { error: error.message })
    }
  }

  if (req.method === 'GET' && req.url?.startsWith('/api/auth/telegram/link-status')) {
    const requestUrl = new URL(req.url, `http://${req.headers.host}`)
    const token = requestUrl.searchParams.get('token') ?? ''
    const pendingLink = state.pendingLinks[token]

    return json(res, 200, {
      linked: Boolean(pendingLink?.linkedAt),
    })
  }

  if (req.method === 'POST' && req.url === '/api/auth/telegram/send-code') {
    try {
      const body = await readBody(req)
      const phone = normalizePhone(body.phone)

      if (!state.phoneLinks[phone]?.chatId) {
        return json(res, 400, { error: 'Telegram bot hali ulanmagan.' })
      }

      const result = await sendOtpToPhone(phone)
      return json(res, 200, result)
    } catch (error) {
      return json(res, 500, { error: error.message })
    }
  }

  if (req.method === 'POST' && req.url === '/api/auth/telegram/verify') {
    try {
      const body = await readBody(req)
      const phone = normalizePhone(body.phone)
      const code = String(body.code ?? '').trim()
      const session = state.otpSessions[phone]

      if (!session || session.expiresAt < Date.now()) {
        return json(res, 400, { error: 'Kod muddati tugagan yoki topilmadi.' })
      }

      if (session.code !== code) {
        return json(res, 400, { error: "Kod noto'g'ri." })
      }

      delete state.otpSessions[phone]
      await persistState()

      return json(res, 200, {
        ok: true,
        user: {
          phone,
          loginAt: Date.now(),
        },
      })
    } catch (error) {
      return json(res, 500, { error: error.message })
    }
  }

  if (req.method === 'POST' && req.url === '/api/product-images') {
    try {
      const body = await readBody(req)
      const items = Array.isArray(body.items) ? body.items : []
      const images = {}

      if (!PEXELS_API_KEY) {
        return json(res, 200, {
          ok: true,
          configured: false,
          images,
        })
      }

      for (const item of items.slice(0, 12)) {
        const id = String(item.id ?? '').trim()
        const query = String(item.query ?? '').trim()

        if (!id || !query) {
          continue
        }

        try {
          images[id] = await pexelsRequest(query)
        } catch (error) {
          images[id] = ''
          console.error('[product-images]', id, error.message)
        }
      }

      return json(res, 200, {
        ok: true,
        configured: true,
        images,
      })
    } catch (error) {
      return json(res, 500, { error: error.message })
    }
  }

  return json(res, 404, { error: 'Not found' })
}

async function bootstrap() {
  await ensureStorage()

  if (BOT_TOKEN) {
    try {
      await resolveBotUsername()
      await prepareTelegramPolling()
      await pollTelegram()
      setInterval(pollTelegram, POLL_INTERVAL_MS)
    } catch (error) {
      lastTelegramError = error.message
      console.error('[telegram-init]', error.message)
    }
  } else {
    console.warn('TELEGRAM_BOT_TOKEN topilmadi. Telegram login ishlashi uchun .env kiriting.')
  }

  const server = createServer((req, res) => {
    handleRequest(req, res)
  })

  server.listen(PORT, () => {
    console.log(`Telegram auth server running on http://localhost:${PORT}`)
  })
}

bootstrap()
