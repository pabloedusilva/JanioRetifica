const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/** Formata valores monetários sempre em reais e com duas casas decimais. */
export function formatarMoeda(valor: number): string {
  return moeda.format(valor)
}

/**
 * Converte o texto digitado no campo de valor para número.
 * Aceita vírgula ou ponto e devolve `null` quando o campo fica vazio.
 */
export function converterValorMonetario(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.-]/g, '').trim()
  if (!limpo) return null
  const normalizado = limpo.includes(',')
    ? limpo.replace(/\./g, '').replace(',', '.')
    : limpo
  const valor = Number(normalizado)
  return Number.isFinite(valor) ? valor : null
}

/** Prepara um valor salvo para reaparecer no campo sem símbolos monetários. */
export function valorParaCampo(valor: number | null): string {
  if (valor === null) return ''
  return valor.toFixed(2).replace('.', ',')
}
