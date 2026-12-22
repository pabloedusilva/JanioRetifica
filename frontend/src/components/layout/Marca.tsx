interface MarcaProps {
  compacta?: boolean
}

/**
 * Assinatura tipográfica da oficina: nome em grafite com um filete dourado
 * discreto acima, referência sutil à fachada sem pesar na interface.
 */
export function Marca({ compacta = false }: MarcaProps) {
  return (
    <div className={`marca${compacta ? ' marca--compacta' : ''}`} aria-label="Jânio Retífica">
      <span className="marca__textos">
        <strong>Jânio Retífica</strong>
        {!compacta && <small>Álcool · Diesel · Gasolina</small>}
      </span>
    </div>
  )
}
