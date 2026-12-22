import { useCallback, useEffect, useMemo, useState } from 'react'
import { criarOrcamentoInicial } from '../domain/orcamento/estadoInicial'
import type { OrcamentoRascunho } from '../domain/orcamento/tipos'
import {
  carregarRascunho,
  limparRascunho,
  salvarRascunho,
} from '../services/armazenamentoLocal'

/** Indica se o rascunho já contém alguma informação digitada pelo usuário. */
export function rascunhoPossuiConteudo(orcamento: OrcamentoRascunho | null): boolean {
  if (!orcamento) return false
  return Boolean(
    orcamento.clienteNome.trim() ||
      orcamento.clienteTelefone.trim() ||
      orcamento.motorId ||
      orcamento.motorPersonalizado.trim() ||
      orcamento.itens.length ||
      orcamento.observacoes.trim(),
  )
}

/**
 * Concentra o estado do orçamento e o salvamento automático do rascunho.
 * A gravação é adiada por alguns instantes para não escrever no navegador
 * a cada tecla digitada.
 */
export function useRascunhoOrcamento() {
  const [rascunhoSalvo] = useState(carregarRascunho)
  const [orcamento, setOrcamento] = useState<OrcamentoRascunho>(
    () => rascunhoSalvo ?? criarOrcamentoInicial(),
  )
  const [editando, setEditando] = useState(false)

  const possuiRascunho = useMemo(
    () => rascunhoPossuiConteudo(rascunhoSalvo),
    [rascunhoSalvo],
  )

  useEffect(() => {
    if (!editando) return
    const temporizador = window.setTimeout(() => salvarRascunho(orcamento), 350)
    return () => window.clearTimeout(temporizador)
  }, [editando, orcamento])

  const atualizar = useCallback(
    (alteracao: Partial<OrcamentoRascunho>) => {
      setOrcamento((atual) => ({
        ...atual,
        ...alteracao,
        atualizadoEm: new Date().toISOString(),
      }))
    },
    [],
  )

  const iniciarNovo = useCallback(() => {
    limparRascunho()
    setOrcamento(criarOrcamentoInicial())
    setEditando(true)
  }, [])

  const continuarRascunho = useCallback(() => {
    if (rascunhoSalvo) setOrcamento(rascunhoSalvo)
    setEditando(true)
  }, [rascunhoSalvo])

  const concluirEdicao = useCallback(() => {
    limparRascunho()
    setEditando(false)
  }, [])

  return {
    orcamento,
    atualizar,
    possuiRascunho,
    editando,
    iniciarNovo,
    continuarRascunho,
    concluirEdicao,
  }
}
