import { CheckCircle2, Plus, Printer, Share2 } from 'lucide-react'
import type { OrcamentoFinalizado } from '../../../domain/orcamento/tipos'
import { formatarMoeda } from '../../../utils/formatacao'

interface TelaSucessoProps {
  orcamento: OrcamentoFinalizado
  mensagemCompartilhamento: string
  aoImprimir: () => void
  aoCompartilhar: () => void
  aoCriarNovo: () => void
}

/** Confirma a finalização e oferece as ações naturais seguintes do atendimento. */
export function TelaSucesso({
  orcamento,
  mensagemCompartilhamento,
  aoImprimir,
  aoCompartilhar,
  aoCriarNovo,
}: TelaSucessoProps) {
  return (
    <main className="pagina-orcamento">
      <section className="cartao-etapa sucesso" aria-labelledby="titulo-sucesso">
        <span className="sucesso__icone" aria-hidden="true">
          <CheckCircle2 size={42} strokeWidth={1.8} />
        </span>
        <h1 id="titulo-sucesso">Orçamento finalizado</h1>
        <p>
          O orçamento de <strong>{orcamento.clienteNome}</strong> foi{' '}
          {orcamento.origem === 'api'
            ? 'enviado para a API e salvo neste aparelho.'
            : 'salvo neste aparelho, pronto para conectar ao backend quando ele existir.'}{' '}
          Total informado: <strong>{formatarMoeda(orcamento.total)}</strong>.
        </p>

        {mensagemCompartilhamento && (
          <p className="alerta-erro" role="status">
            {mensagemCompartilhamento}
          </p>
        )}

        <div className="sucesso__acoes">
          <button type="button" className="botao botao--principal" onClick={aoImprimir}>
            <Printer size={19} aria-hidden="true" />
            Imprimir ou salvar PDF
          </button>
          <button type="button" className="botao botao--secundario" onClick={aoCompartilhar}>
            <Share2 size={19} aria-hidden="true" />
            Compartilhar
          </button>
          <button type="button" className="botao botao--dourado" onClick={aoCriarNovo}>
            <Plus size={19} aria-hidden="true" />
            Novo orçamento
          </button>
        </div>
      </section>
    </main>
  )
}
