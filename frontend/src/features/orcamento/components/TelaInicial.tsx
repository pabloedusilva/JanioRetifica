import { Plus } from 'lucide-react'
import { Marca } from '../../../components/layout/Marca'
import { useDataAtual } from '../../../hooks/useDataAtual'
import { dataHojeISO, formatarDataExtensa, saudacaoAtual } from '../../../utils/datas'

interface TelaInicialProps {
  aoIniciar: () => void
}

/**
 * Tela de abertura intencionalmente simples: saudação, data e uma única ação
 * principal. A marca identifica a oficina sem competir com o botão Novo.
 */
export function TelaInicial({ aoIniciar }: TelaInicialProps) {
  const agora = useDataAtual()

  return (
    <main className="tela-inicial">
      <header className="tela-inicial__topo">
        <Marca />
        <div className="tela-inicial__saudacao">
          <p>{saudacaoAtual(agora)}</p>
          <time dateTime={dataHojeISO(agora)}>{formatarDataExtensa(dataHojeISO(agora))}</time>
        </div>
      </header>

      <section className="tela-inicial__acao" aria-label="Novo orçamento">
        <button type="button" className="botao-novo" onClick={aoIniciar} autoFocus>
          <span className="botao-novo__icone" aria-hidden="true">
            <Plus size={42} strokeWidth={1.8} />
          </span>
          <span>Novo</span>
          <small>orçamento</small>
        </button>
      </section>
    </main>
  )
}
