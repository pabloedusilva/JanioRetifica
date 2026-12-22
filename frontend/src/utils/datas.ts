/** Formata a data local no padrão usado por campos `input type="date"`. */
export function dataHojeISO(data = new Date()): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

/** Escolhe a saudação pelo horário local de quem está usando o aplicativo. */
export function saudacaoAtual(data = new Date()): string {
  const hora = data.getHours()
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

/** Exibe a data completa em português sem depender do fuso ao interpretar o ISO. */
export function formatarDataExtensa(dataISO: string): string {
  const [ano, mes, dia] = dataISO.split('-').map(Number)
  if (!ano || !mes || !dia) return dataISO
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(ano, mes - 1, dia)))
}

/** Exibe datas do orçamento no padrão brasileiro curto. */
export function formatarData(dataISO: string): string {
  const [ano, mes, dia] = dataISO.split('-')
  if (!ano || !mes || !dia) return dataISO
  return `${dia}/${mes}/${ano}`
}
