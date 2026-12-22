/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço público da API; nunca deve conter senha ou chave privada. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
