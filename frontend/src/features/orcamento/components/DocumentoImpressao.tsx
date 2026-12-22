import { GRUPOS_SERVICOS, obterNomeMotor, obterServico } from '../../../domain/orcamento/catalogo'
import { agruparItensPorGrupo, calcularTotal } from '../../../domain/orcamento/calculos'
import type { OrcamentoFinalizado, OrcamentoRascunho } from '../../../domain/orcamento/tipos'
import { formatarData } from '../../../utils/datas'
import { formatarMoeda } from '../../../utils/formatacao'
import { detalheDoItem } from '../resumoOrcamento'

interface DocumentoImpressaoProps {
  orcamento: OrcamentoRascunho | OrcamentoFinalizado
}

/**
 * Versão limpa do orçamento para papel ou PDF.
 * Ela fica oculta na tela e só aparece no comando de impressão do navegador.
 */
export function DocumentoImpressao({ orcamento }: DocumentoImpressaoProps) {
  const grupos = agruparItensPorGrupo(orcamento)
  const identificador = 'id' in orcamento ? orcamento.id.slice(0, 8).toUpperCase() : 'RASCUNHO'

  return (
    <article className="documento-impressao" aria-hidden="true">
      <header className="documento-impressao__cabecalho">
        <div>
          <h1>Jânio Retífica</h1>
          <p>Retífica de motor a álcool, diesel e gasolina</p>
        </div>
        <div className="documento-impressao__numero">
          <strong>Orçamento</strong>
          <p>{identificador}</p>
        </div>
      </header>

      <section className="documento-impressao__dados">
        <div>
          <small>Cliente</small>
          <strong>{orcamento.clienteNome.trim()}</strong>
          {orcamento.clienteTelefone.trim() && <div>{orcamento.clienteTelefone.trim()}</div>}
        </div>
        <div>
          <small>Motor</small>
          <strong>{obterNomeMotor(orcamento.motorId, orcamento.motorPersonalizado)}</strong>
        </div>
        <div>
          <small>Data</small>
          <strong>{formatarData(orcamento.data)}</strong>
        </div>
      </section>

      {GRUPOS_SERVICOS.map((grupo) => {
        const itens = grupos[grupo.id]
        if (!itens?.length) return null

        return (
          <section key={grupo.id}>
            <h2>{grupo.nome}</h2>
            <table>
              <thead>
                <tr>
                  <th>Serviço</th>
                  <th>Qtd.</th>
                  <th>Valor</th>
                </tr>
              </thead>
              <tbody>
                {itens.map((item) => {
                  const servico = obterServico(item.servicoId)
                  if (!servico) return null
                  const detalhe = detalheDoItem(orcamento, item)
                  return (
                    <tr key={item.servicoId}>
                      <td>
                        <strong>{servico.nome}</strong>
                        {detalhe && <div>{detalhe}</div>}
                      </td>
                      <td>{item.quantidade}</td>
                      <td>
                        {item.valorUnitario === null
                          ? 'A confirmar'
                          : formatarMoeda(item.quantidade * item.valorUnitario)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>
        )
      })}

      {orcamento.observacoes.trim() && (
        <section>
          <h2>Observações</h2>
          <p>{orcamento.observacoes.trim()}</p>
        </section>
      )}

      <div className="documento-impressao__total">
        <span>Total informado</span>
        <span>{formatarMoeda(calcularTotal(orcamento))}</span>
      </div>

      <footer className="documento-impressao__rodape">
        Desenvolvido por Pablo Silva
      </footer>
    </article>
  )
}
