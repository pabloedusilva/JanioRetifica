import { Check } from 'lucide-react'

const ETAPAS = ['Cliente', 'Motor', 'Serviços', 'Resumo'] as const

interface ProgressoEtapasProps {
  etapaAtual: number
}

/** Mostra onde o atendimento está e quais etapas já foram concluídas. */
export function ProgressoEtapas({ etapaAtual }: ProgressoEtapasProps) {
  return (
    <nav className="progresso" aria-label="Progresso do orçamento">
      <div className="progresso__cabecalho">
        <p>Novo orçamento</p>
        <strong>
          Etapa {etapaAtual + 1} de {ETAPAS.length}
        </strong>
      </div>
      <ol className="progresso__etapas">
        {ETAPAS.map((etapa, indice) => (
          <li
            key={etapa}
            className={indice === etapaAtual ? 'ativa' : indice < etapaAtual ? 'concluida' : ''}
            aria-current={indice === etapaAtual ? 'step' : undefined}
          >
            <span aria-hidden="true">
              {indice < etapaAtual ? <Check size={15} strokeWidth={3} /> : indice + 1}
            </span>
            {etapa}
          </li>
        ))}
      </ol>
    </nav>
  )
}
