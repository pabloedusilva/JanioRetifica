import { GRUPOS_SERVICOS, obterNomeMotor, obterServico } from '../../../domain/orcamento/catalogo'
import {
  agruparItensPorGrupo,
  calcularTotal,
  todosItensPossuemValor,
} from '../../../domain/orcamento/calculos'
import type { ErrosOrcamento, OrcamentoRascunho } from '../../../domain/orcamento/tipos'
import { formatarData } from '../../../utils/datas'
import { formatarMoeda } from '../../../utils/formatacao'
import { detalheDoItem } from '../resumoOrcamento'

interface EtapaResumoProps {
  orcamento: OrcamentoRascunho
  erros: ErrosOrcamento
  atualizar: (alteracao: Partial<OrcamentoRascunho>) => void
}

/** Última etapa: conferência completa antes de salvar, imprimir ou compartilhar. */
export function EtapaResumo({ orcamento, erros, atualizar }: EtapaResumoProps) {
  const grupos = agruparItensPorGrupo(orcamento)
  const total = calcularTotal(orcamento)
  const valoresCompletos = todosItensPossuemValor(orcamento)

  return (
    <section aria-labelledby="titulo-resumo">
      <div className="etapa__cabecalho">
        <h2 id="titulo-resumo">Confira o orçamento</h2>
        <p>Revise cliente, motor e serviços. Você ainda pode voltar para ajustar qualquer etapa.</p>
      </div>

      <div className="resumo-cabecalho">
        <div className="resumo-dado">
          <small>Cliente</small>
          <strong>{orcamento.clienteNome.trim() || 'Não informado'}</strong>
          {orcamento.clienteTelefone.trim() && <div>{orcamento.clienteTelefone.trim()}</div>}
        </div>
        <div className="resumo-dado">
          <small>Motor</small>
          <strong>
            {obterNomeMotor(orcamento.motorId, orcamento.motorPersonalizado) || 'Não informado'}
          </strong>
        </div>
        <div className="resumo-dado">
          <small>Data</small>
          <strong>{formatarData(orcamento.data)}</strong>
        </div>
      </div>

      {GRUPOS_SERVICOS.map((grupo) => {
        const itens = grupos[grupo.id]
        if (!itens?.length) return null

        return (
          <section className="resumo-grupo" key={grupo.id} aria-labelledby={`resumo-${grupo.id}`}>
            <h3 id={`resumo-${grupo.id}`}>{grupo.nome}</h3>
            <div className="tabela-resumo">
              {itens.map((item) => {
                const servico = obterServico(item.servicoId)
                if (!servico) return null
                const detalhe = detalheDoItem(orcamento, item)

                return (
                  <div className="linha-resumo" key={item.servicoId}>
                    <div className="linha-resumo__servico">
                      <strong>{servico.nome}</strong>
                      {detalhe && <small>{detalhe}</small>}
                    </div>
                    <span className="linha-resumo__quantidade">{item.quantidade}x</span>
                    <span className="linha-resumo__valor">
                      {item.valorUnitario === null
                        ? 'A confirmar'
                        : formatarMoeda(item.quantidade * item.valorUnitario)}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}

      <div className="campo" style={{ marginTop: '1.4rem' }}>
        <label htmlFor="observacoes">Observações (opcional)</label>
        <textarea
          id="observacoes"
          value={orcamento.observacoes}
          maxLength={1000}
          placeholder="Ex.: cliente trará as peças na segunda-feira; conferir folga dos pistões."
          aria-invalid={Boolean(erros.observacoes)}
          aria-describedby={erros.observacoes ? 'observacoes-erro' : undefined}
          onChange={(evento) =>
            atualizar({ observacoes: evento.target.value.slice(0, 1000) })
          }
        />
        {erros.observacoes && (
          <p className="campo__erro" id="observacoes-erro" role="alert">
            {erros.observacoes}
          </p>
        )}
      </div>

      <div className="total-orcamento" aria-live="polite">
        <div>
          <strong>Total do orçamento</strong>
          <small>
            {valoresCompletos
              ? 'Todos os serviços selecionados possuem valor.'
              : 'Itens sem valor aparecem como “a confirmar” e não entram no total.'}
          </small>
        </div>
        <strong>{formatarMoeda(total)}</strong>
      </div>
    </section>
  )
}
