export function toSomAmount(value) {
  const amount = Number(value || 0)

  if (Math.abs(amount) >= 1000) {
    return Math.round(amount)
  }

  return Math.round(amount * 1000)
}

export function formatSom(value) {
  return `${toSomAmount(value).toLocaleString('uz-UZ')} so'm`
}
