import { calcularTotal } from '../../domain/orcamento/calculos'
import type { OrcamentoFinalizado, OrcamentoRascunho } from '../../domain/orcamento/tipos'
import { salvarOrcamentoLocal } from '../armazenamentoLocal'
import { enviarJson, obterUrlApi } from './clienteHttp'

interface RespostaCriacaoOrcamento {
  id?: unknown
}

/** Gera um identificador local quando a API ainda não está conectada. */
function criarIdentificadorLocal(): string {
  if ('randomUUID' in crypto) return crypto.randomUUID()
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Finaliza o orçamento na API quando `VITE_API_URL` estiver configurada.
 * Sem backend, salva neste aparelho e deixa a origem explícita no registro,
 * sem fingir que o orçamento já foi sincronizado com um servidor.
 */
export async function finalizarOrcamento(
  rascunho: OrcamentoRascunho,
): Promise<OrcamentoFinalizado> {
  const base: OrcamentoFinalizado = {
    ...rascunho,
    clienteNome: rascunho.clienteNome.trim(),
    motorPersonalizado: rascunho.motorPersonalizado.trim(),
    observacoes: rascunho.observacoes.trim(),
    id: criarIdentificadorLocal(),
    criadoEm: new Date().toISOString(),
    total: calcularTotal(rascunho),
    origem: 'local',
  }

  if (!obterUrlApi()) {
    salvarOrcamentoLocal(base)
    return base
  }

  const resposta = await enviarJson<RespostaCriacaoOrcamento>('/orcamentos', base)
  const finalizado: OrcamentoFinalizado = {
    ...base,
    id: typeof resposta.id === 'string' && resposta.id ? resposta.id : base.id,
    origem: 'api',
  }
  salvarOrcamentoLocal(finalizado)
  return finalizado
}
