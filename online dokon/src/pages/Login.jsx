import { useEffect, useState } from 'react'
import { useLanguage } from '../context/LanguageContext'

const PHONE_PREFIX = '+998'
const PHONE_GROUPS = [2, 3, 2, 2]

function formatLocalPhone(value) {
  const maxDigits = PHONE_GROUPS.reduce((sum, size) => sum + size, 0)
  const digits = value.replace(/\D/g, '').slice(0, maxDigits)
  const parts = []
  let cursor = 0

  for (const size of PHONE_GROUPS) {
    const chunk = digits.slice(cursor, cursor + size)

    if (!chunk) {
      break
    }

    parts.push(chunk)
    cursor += size
  }

  return parts.join('-')
}

async function apiRequest(url, payload) {
  let response

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error('Server bilan ulanish yo‘q. `npm run server` ni ishga tushiring.')
  }

  const rawText = await response.text()
  let data = {}

  try {
    data = rawText ? JSON.parse(rawText) : {}
  } catch {
    throw new Error('Server javobi noto‘g‘ri. `npm run server` ishlayotganini tekshiring.')
  }

  if (!response.ok) {
    throw new Error(data.error || 'Request failed')
  }

  return data
}

async function getJson(url) {
  let response

  try {
    response = await fetch(url)
  } catch {
    throw new Error('Server bilan ulanish yo‘q. `npm run server` ni ishga tushiring.')
  }

  const rawText = await response.text()
  let data = {}

  try {
    data = rawText ? JSON.parse(rawText) : {}
  } catch {
    throw new Error('Server javobi noto‘g‘ri. `npm run server` ishlayotganini tekshiring.')
  }

  if (!response.ok) {
    throw new Error(data.error || 'Request failed')
  }

  return data
}

function Login({ onNavigate }) {
  const { t } = useLanguage()
  const [phoneLocal, setPhoneLocal] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState('phone')
  const [message, setMessage] = useState('')
  const [linkToken, setLinkToken] = useState('')
  const [botUrl, setBotUrl] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [serverHint, setServerHint] = useState('')

  const phoneDigits = phoneLocal.replace(/\D/g, '')
  const expectedDigits = PHONE_GROUPS.reduce((sum, size) => sum + size, 0)
  const phone = `${PHONE_PREFIX}${phoneDigits}`
  const formattedPhone = phoneLocal ? `${PHONE_PREFIX} ${phoneLocal}` : PHONE_PREFIX
  const phonePlaceholder = PHONE_GROUPS.map((size) => '0'.repeat(size)).join('-')

  useEffect(() => {
    const runHealthCheck = async () => {
      try {
        const data = await getJson('/api/health')

        if (!data.botConfigured) {
          setServerHint('Bot token serverda ulanmagan.')
          return
        }

        if (data.lastTelegramError) {
          setServerHint(`Telegram xatosi: ${data.lastTelegramError}`)
          return
        }

        setServerHint('')
      } catch (error) {
        setServerHint(error.message)
      }
    }

    runHealthCheck()
  }, [])

  useEffect(() => {
    if (step !== 'link' || !linkToken) {
      return
    }

    const intervalId = window.setInterval(async () => {
      try {
        const data = await getJson(`/api/auth/telegram/link-status?token=${linkToken}`)

        if (data.linked) {
          await apiRequest('/api/auth/telegram/send-code', { phone })
          setStep('otp')
          setMessage(`${t('messageCodeSent')}: ${formattedPhone}`)
          window.clearInterval(intervalId)
        }
      } catch {
        // ignore polling errors and keep polling
      }
    }, 3000)

    return () => window.clearInterval(intervalId)
  }, [formattedPhone, linkToken, phone, step, t])

  const resetToPhoneStep = () => {
    setStep('phone')
    setOtp('')
    setLinkToken('')
    setBotUrl('')
    setPhoneLocal('')
    setMessage('')
  }

  const startTelegramLogin = async (event) => {
    event.preventDefault()

    if (phoneDigits.length < expectedDigits) {
      setMessage(t('messageEnterEmail'))
      return
    }

    setIsBusy(true)

    try {
      const result = await apiRequest('/api/auth/telegram/start', { phone })

      if (result.status === 'link_required') {
        setStep('link')
        setLinkToken(result.token)
        setBotUrl(result.botUrl)
        setMessage(t('waitingForTelegram'))
      }

      if (result.status === 'otp_sent') {
        setStep('otp')
        setMessage(`${t('messageCodeSent')}: ${formattedPhone}`)
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsBusy(false)
    }
  }

  const checkLinkAndSendCode = async () => {
    setIsBusy(true)

    try {
      const data = await getJson(`/api/auth/telegram/link-status?token=${linkToken}`)

      if (!data.linked) {
        setMessage(t('waitingForTelegram'))
        return
      }

      await apiRequest('/api/auth/telegram/send-code', { phone })
      setStep('otp')
      setMessage(`${t('messageCodeSent')}: ${formattedPhone}`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsBusy(false)
    }
  }

  const verifyCode = async (event) => {
    event.preventDefault()
    setIsBusy(true)

    try {
      await apiRequest('/api/auth/telegram/verify', { phone, code: otp })
      setMessage(t('messageVerified'))
      onNavigate('home')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <section className="login-layout page-enter">
      <div className="login-showcase page-enter page-enter--soft">
        <p className="hero__eyebrow">{t('secureAccess')}</p>
        <h2>{t('loginHeroTitle')}</h2>
        <p>{t('loginHeroText')}</p>

        <div className="login-benefits">
          <div className="login-benefit">
            <span>01</span>
            <p>{t('loginBenefit1')}</p>
          </div>
          <div className="login-benefit">
            <span>02</span>
            <p>{t('loginBenefit2')}</p>
          </div>
          <div className="login-benefit">
            <span>03</span>
            <p>{t('loginBenefit3')}</p>
          </div>
        </div>
      </div>

      <div className="login-card page-enter page-enter--delay">
        <div className="login-card__top">
          <span className="login-card__badge">{t('otpBadge')}</span>
          <h3>
            {step === 'phone'
              ? t('enterEmail')
              : step === 'link'
                ? t('telegramLinkTitle')
                : t('telegramCodeTitle')}
          </h3>
          <p>
            {step === 'phone'
              ? t('telegramPhonePrompt')
              : step === 'link'
                ? t('telegramLinkText')
                : t('telegramCodePrompt')}
          </p>
        </div>

        {step === 'phone' ? (
          <form className="login-form" onSubmit={startTelegramLogin}>
            <label className="field">
              <span>{t('phone')}</span>
              <div className="phone-input">
                <span className="phone-input__prefix">{PHONE_PREFIX}</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder={phonePlaceholder}
                  value={phoneLocal}
                  onChange={(event) => setPhoneLocal(formatLocalPhone(event.target.value))}
                />
              </div>
            </label>

            <button type="submit" disabled={isBusy}>
              {t('sendCode')}
            </button>
          </form>
        ) : null}

        {step === 'link' ? (
          <div className="login-form">
            <a className="login-link-button" href={botUrl} target="_blank" rel="noreferrer">
              {t('openBot')}
            </a>
            <button type="button" onClick={checkLinkAndSendCode} disabled={isBusy}>
              {t('checkLink')}
            </button>
            <button className="text-button text-button--left" type="button" onClick={resetToPhoneStep}>
              {t('changeEmail')}
            </button>
          </div>
        ) : null}

        {step === 'otp' ? (
          <form className="login-form" onSubmit={verifyCode}>
            <label className="field">
              <span>{t('verificationCode')}</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
              />
            </label>

            <div className="otp-meta">
              <span className="otp-note">{t('loggedInAs')}: {formattedPhone}</span>
              <button className="text-button" type="button" onClick={resetToPhoneStep}>
                {t('changeEmail')}
              </button>
            </div>

            <button type="submit" disabled={isBusy}>
              {t('confirmCode')}
            </button>
          </form>
        ) : null}

        {message ? <p className="login-status">{message}</p> : null}
        {!message && serverHint ? <p className="login-status">{serverHint}</p> : null}
      </div>
    </section>
  )
}

export default Login
