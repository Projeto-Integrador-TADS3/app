/** Formata horas decimais no padrão pt-BR, ex.: 3.5 -> "3,5 h". */
export function formatHours(value: number | null | undefined): string {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : 0
  return `${n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} h`
}

/**
 * Converte o texto digitado (aceita vírgula ou ponto) em número.
 * Retorna NaN quando o texto não é um número válido.
 */
export function parseHoursInput(text: string): number {
  const normalized = text.trim().replace(',', '.')
  if (!normalized) return NaN
  if (!/^\d+(\.\d+)?$/.test(normalized)) return NaN
  return parseFloat(normalized)
}

/** Mantém apenas dígitos e um único separador decimal. */
export function sanitizeHoursInput(text: string): string {
  const cleaned = text.replace(/[^\d.,]/g, '').replace('.', ',')
  const [intPart, ...rest] = cleaned.split(',')
  return rest.length > 0 ? `${intPart},${rest.join('').slice(0, 2)}` : intPart
}
