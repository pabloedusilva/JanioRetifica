import { obterServico } from '../domain/orcamento/catalogo'
import type { OrcamentoFinalizado, OrcamentoRascunho } from '../domain/orcamento/tipos'

const CHAVE_RASCUNHO = 'janio-retifica:orcamento-rascunho:v1'
const CHAVE_HISTORICO = 'janio-retifica:orcamentos-finalizados:v1'
const LIMITE_HISTORICO_LOCAL = 50

function objetoValido(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

function texto(valor: unknown, limite: number): string {
  return typeof valor === 'string' ? valor.slice(0, limite) : ''
}

function numeroInteiro(valor: unknown, minimo: number, maximo: number, padrao: number) {
  return typeof valor === 'number' && Number.isInteger(valor)
    ? Math.min(maximo, Math.max(minimo, valor))
    : padrao
}

/**
 * Reconstrói o rascunho campo a campo.
 * Dados antigos ou alterados manualmente no navegador nunca entram direto no
 * estado da aplicação, o que evita quebrar a tela e limita valores absurdos.
 */
export function sanitizarRascunho(valor: unknown): OrcamentoRascunho | null {
  if (!objetoValido(valor) || valor.versao !== 1) return null

  const detalhesBloco = objetoValido(valor.detalhesBloco) ? valor.detalhesBloco : {}
  const detalhesVirabrequim = objetoValido(valor.detalhesVirabrequim)
    ? valor.detalhesVirabrequim
    : {}
  const medida = texto(detalhesBloco.medidaRetifica, 10)
  const itensBrutos = Array.isArray(valor.itens) ? valor.itens.slice(0, 100) : []
  const ids = new Set<string>()

  const itens = itensBrutos.flatMap((item) => {
    if (!objetoValido(item) || typeof item.servicoId !== 'string') return []
    const servico = obterServico(item.servicoId)
    if (!servico || ids.has(servico.id)) return []
    ids.add(servico.id)

    const valorUnitario =
      typeof item.valorUnitario === 'number' &&
      Number.isFinite(item.valorUnitario) &&
      item.valorUnitario >= 0 &&
      item.valorUnitario <= 1_000_000
        ? item.valorUnitario
        : null

    return [
      {
        servicoId: servico.id,
        quantidade: numeroInteiro(
          item.quantidade,
          1,
          servico.quantidadeMaxima,
          servico.quantidadePadrao,
        ),
        valorUnitario,
      },
    ]
  })

  return {
    versao: 1,
    clienteNome: texto(valor.clienteNome, 100),
    clienteTelefone: texto(valor.clienteTelefone, 20),
    data: texto(valor.data, 10),
    motorId: texto(valor.motorId, 80),
    motorPersonalizado: texto(valor.motorPersonalizado, 100),
    itens,
    detalhesBloco: {
      medidaRetifica:
        medida === '0.40' || medida === '0.50' || medida === '0.60' || medida === '1.00'
          ? medida
          : '',
      cilindrosParaEncamisar: numeroInteiro(
        detalhesBloco.cilindrosParaEncamisar,
        1,
        16,
        1,
      ),
      cilindrosParaCortar: numeroInteiro(detalhesBloco.cilindrosParaCortar, 0, 16, 1),
    },
    detalhesVirabrequim: {
      medidaFixo: texto(detalhesVirabrequim.medidaFixo, 20),
      medidaMovel: texto(detalhesVirabrequim.medidaMovel, 20),
    },
    observacoes: texto(valor.observacoes, 1000),
    atualizadoEm: texto(valor.atualizadoEm, 40) || new Date().toISOString(),
  }
}

/** Lê o rascunho salvo neste aparelho, ignorando conteúdo corrompido. */
export function carregarRascunho(): OrcamentoRascunho | null {
  try {
    const conteudo = window.localStorage.getItem(CHAVE_RASCUNHO)
    return conteudo ? sanitizarRascunho(JSON.parse(conteudo) as unknown) : null
  } catch {
    return null
  }
}

/** Salva o rascunho somente neste navegador; nenhum dado sai do aparelho. */
export function salvarRascunho(orcamento: OrcamentoRascunho): void {
  try {
    window.localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(orcamento))
  } catch {
    // Navegadores em modo restrito podem bloquear o armazenamento local.
  }
}

/** Remove o rascunho depois da finalização ou quando um novo é iniciado. */
export function limparRascunho(): void {
  try {
    window.localStorage.removeItem(CHAVE_RASCUNHO)
  } catch {
    // A ausência de permissão para limpar não impede o uso do aplicativo.
  }
}

/**
 * Guarda uma cópia local limitada dos orçamentos finalizados.
 * Isso mantém o frontend útil antes do backend e evita crescimento sem limite.
 */
export function salvarOrcamentoLocal(orcamento: OrcamentoFinalizado): void {
  try {
    const conteudo = window.localStorage.getItem(CHAVE_HISTORICO)
    const historicoBruto: unknown = conteudo ? JSON.parse(conteudo) : []
    const historico = Array.isArray(historicoBruto) ? historicoBruto : []
    const atualizado = [orcamento, ...historico].slice(0, LIMITE_HISTORICO_LOCAL)
    window.localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(atualizado))
  } catch {
    // O orçamento continua visível para impressão mesmo sem armazenamento.
  }
}
