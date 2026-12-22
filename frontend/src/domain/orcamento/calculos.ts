import { obterServico } from './catalogo'
import type { ItemOrcamento, OrcamentoRascunho } from './tipos'

/** Soma somente itens com valor informado; itens sem preço não viram zero disfarçado. */
export function calcularTotal(orcamento: OrcamentoRascunho): number {
  return orcamento.itens.reduce((total, item) => {
    if (item.valorUnitario === null) return total
    return total + item.quantidade * item.valorUnitario
  }, 0)
}

/** Informa se todos os serviços selecionados já receberam valor unitário. */
export function todosItensPossuemValor(orcamento: OrcamentoRascunho): boolean {
  return (
    orcamento.itens.length > 0 &&
    orcamento.itens.every((item) => item.valorUnitario !== null)
  )
}

/** Agrupa os itens na ordem dos grupos para o resumo e para a impressão. */
export function agruparItensPorGrupo(orcamento: OrcamentoRascunho) {
  return orcamento.itens.reduce<Record<string, ItemOrcamento[]>>((grupos, item) => {
    const servico = obterServico(item.servicoId)
    if (!servico) return grupos
    grupos[servico.grupoId] = [...(grupos[servico.grupoId] ?? []), item]
    return grupos
  }, {})
}
