import { useEffect, useState } from 'react'

/**
 * Mantém a saudação e a data corretas se o aplicativo ficar aberto
 * durante a virada do período ou da meia-noite.
 */
export function useDataAtual(): Date {
  const [agora, setAgora] = useState(() => new Date())

  useEffect(() => {
    const intervalo = window.setInterval(() => setAgora(new Date()), 60_000)
    return () => window.clearInterval(intervalo)
  }, [])

  return agora
}
