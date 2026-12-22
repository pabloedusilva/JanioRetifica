const TEMPO_LIMITE_MS = 12_000

/**
 * Resolve a URL pública da API sem aceitar protocolos inesperados.
 * Em produção, somente HTTPS é permitido; HTTP fica restrito ao desenvolvimento local.
 */
export function obterUrlApi(): string | null {
  const configurada = import.meta.env.VITE_API_URL?.trim()
  if (!configurada) return null

  try {
    const url = new URL(configurada)
    const local =
      url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]'
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null
    if (url.username || url.password) return null
    return url.toString().replace(/\/$/, '')
  } catch {
    return null
  }
}

/**
 * Envia JSON para a API com tempo limite e sem cookies.
 * A autenticação futura deve usar o mecanismo definido pelo backend, nunca
 * uma chave privada embutida no código do navegador.
 */
export async function enviarJson<TResposta>(
  caminho: string,
  corpo: unknown,
): Promise<TResposta> {
  const base = obterUrlApi()
  if (!base) throw new Error('API não configurada.')

  const controlador = new AbortController()
  const temporizador = window.setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS)

  try {
    const resposta = await fetch(`${base}${caminho}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(corpo),
      credentials: 'omit',
      referrerPolicy: 'strict-origin-when-cross-origin',
      signal: controlador.signal,
    })

    if (!resposta.ok) {
      throw new Error(`A API respondeu com o status ${resposta.status}.`)
    }

    return (await resposta.json()) as TResposta
  } finally {
    window.clearTimeout(temporizador)
  }
}
