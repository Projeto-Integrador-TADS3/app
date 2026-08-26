export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatCurrencyInput(value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function parseCurrencyValue(formatted: string): number {
  const cleaned = formatted.replace(/[^\d,]/g, '').replace(',', '.')
  return Math.round(parseFloat(cleaned) * 100) / 100
}

export function applyCurrencyMask(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (!digits) return ''

  const number = parseInt(digits, 10) / 100
  return number.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
