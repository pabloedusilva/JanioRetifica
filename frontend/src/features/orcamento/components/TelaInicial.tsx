import { Plus } from 'lucide-react'
import { Marca } from '../../../components/layout/Marca'
import { useDataAtual } from '../../../hooks/useDataAtual'
import { dataHojeISO, formatarDataExtensa, saudacaoAtual } from '../../../utils/datas'

interface TelaInicialProps {
  aoIniciar: () => void
}

/**
 * Tela de abertura intencionalmente simples: marca e data no topo, saudação
 * ao centro e uma única ação principal para começar o atendimento.
 */
export function TelaInicial({ aoIniciar }: TelaInicialProps) {
  const agora = useDataAtual()
  const hojeISO = dataHojeISO(agora)

  return (
    <main className="tela-inicial">
      <header className="tela-inicial__topo">
        <Marca />
        <time className="tela-inicial__data" dateTime={hojeISO}>
          {formatarDataExtensa(hojeISO)}
        </time>
      </header>

      <section className="tela-inicial__acao" aria-label="Novo orçamento">
        <h1 className="tela-inicial__saudacao">{saudacaoAtual(agora)}</h1>
        <p className="tela-inicial__apoio">Pronto para montar um novo orçamento?</p>
        <button type="button" className="botao-novo" onClick={aoIniciar} autoFocus>
          <span className="botao-novo__icone" aria-hidden="true">
            <Plus size={22} strokeWidth={2.2} />
          </span>
          <span>Novo orçamento</span>
        </button>
      </section>
    </main>
  )
}
