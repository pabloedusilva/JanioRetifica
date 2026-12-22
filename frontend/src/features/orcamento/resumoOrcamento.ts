import {
  GRUPOS_SERVICOS,
  obterNomeMotor,
  obterServico,
} from '../../domain/orcamento/catalogo'
import { agruparItensPorGrupo, calcularTotal } from '../../domain/orcamento/calculos'
import type { ItemOrcamento, OrcamentoRascunho } from '../../domain/orcamento/tipos'
import { formatarData } from '../../utils/datas'
import { formatarMoeda } from '../../utils/formatacao'

/** Descreve os detalhes técnicos que acompanham um serviço no resumo. */
export function detalheDoItem(
  orcamento: OrcamentoRascunho,
  item: ItemOrcamento,
): string {
  if (item.servicoId === 'bloco-retificar-cilindros' && orcamento.detalhesBloco.medidaRetifica) {
    return `Medida: ${orcamento.detalhesBloco.medidaRetifica.replace('.', ',')} mm`
  }
  if (item.servicoId === 'bloco-encamisamento') {
    const { cilindrosParaEncamisar, cilindrosParaCortar } = orcamento.detalhesBloco
    return `${cilindrosParaEncamisar} para encamisar · ${cilindrosParaCortar} para cortar`
  }
  if (item.servicoId === 'virabrequim-retificar') {
    const { medidaFixo, medidaMovel } = orcamento.detalhesVirabrequim
    return `Fixo: ${medidaFixo || 'não informado'} · Móvel: ${medidaMovel || 'não informado'}`
  }
  return ''
}

/** Monta uma versão em texto simples para compartilhar sem depender de arquivo. */
export function montarTextoOrcamento(orcamento: OrcamentoRascunho): string {
  const grupos = agruparItensPorGrupo(orcamento)
  const linhas = [
    'JÂNIO RETÍFICA',
    'Orçamento de retífica',
    '',
    `Cliente: ${orcamento.clienteNome.trim()}`,
    ...(orcamento.clienteTelefone.trim()
      ? [`Telefone: ${orcamento.clienteTelefone.trim()}`]
      : []),
    `Data: ${formatarData(orcamento.data)}`,
    `Motor: ${obterNomeMotor(orcamento.motorId, orcamento.motorPersonalizado)}`,
  ]

  for (const grupo of GRUPOS_SERVICOS) {
    const itens = grupos[grupo.id]
    if (!itens?.length) continue
    linhas.push('', grupo.nome.toUpperCase())
    for (const item of itens) {
      const servico = obterServico(item.servicoId)
      if (!servico) continue
      const detalhe = detalheDoItem(orcamento, item)
      const valor =
        item.valorUnitario === null
          ? 'valor a confirmar'
          : formatarMoeda(item.quantidade * item.valorUnitario)
      linhas.push(
        `- ${servico.nome} (${item.quantidade}x)${detalhe ? ` — ${detalhe}` : ''}: ${valor}`,
      )
    }
  }

  if (orcamento.observacoes.trim()) {
    linhas.push('', 'Observações:', orcamento.observacoes.trim())
  }

  linhas.push('', `Total informado: ${formatarMoeda(calcularTotal(orcamento))}`)
  return linhas.join('\n')
}
