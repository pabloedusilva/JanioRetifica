interface MarcaProps {
  compacta?: boolean
}

/**
 * Assinatura visual inspirada na fachada: fundo escuro, nome claro e detalhe
 * dourado. O monograma mantém a marca legível mesmo em telas pequenas.
 */
export function Marca({ compacta = false }: MarcaProps) {
  return (
    <div className={`marca${compacta ? ' marca--compacta' : ''}`} aria-label="Jânio Retífica">
      <span className="marca__monograma" aria-hidden="true">
        JR
      </span>
      <span className="marca__textos">
        <strong>
          Jânio <span>Retífica</span>
        </strong>
        {!compacta && <small>Retífica de motor a álcool, diesel e gasolina</small>}
      </span>
    </div>
  )
}
