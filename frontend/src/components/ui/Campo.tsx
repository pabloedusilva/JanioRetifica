import type { InputHTMLAttributes, ReactNode } from 'react'

interface CampoProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  rotulo: string
  erro?: string | undefined
  ajuda?: string | undefined
  icone?: ReactNode | undefined
}

/** Campo rotulado com mensagem de erro associada para leitores de tela. */
export function Campo({ id, rotulo, erro, ajuda, icone, className, ...props }: CampoProps) {
  const descricaoId = erro ? `${id}-erro` : ajuda ? `${id}-ajuda` : undefined

  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <div className="campo__controle">
        {icone && (
          <span className="campo__icone" aria-hidden="true">
            {icone}
          </span>
        )}
        <input
          {...props}
          id={id}
          className={className}
          aria-invalid={Boolean(erro)}
          aria-describedby={descricaoId}
        />
      </div>
      {erro ? (
        <p className="campo__erro" id={`${id}-erro`} role="alert">
          {erro}
        </p>
      ) : ajuda ? (
        <p className="campo__ajuda" id={`${id}-ajuda`}>
          {ajuda}
        </p>
      ) : null}
    </div>
  )
}
