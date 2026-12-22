import { criarOrcamentoInicial } from '../domain/orcamento/estadoInicial'
import { carregarRascunho, salvarRascunho, sanitizarRascunho } from './armazenamentoLocal'

describe('rascunho local', () => {
  it('salva e recupera os dados do atendimento', () => {
    const orcamento = criarOrcamentoInicial(new Date(2026, 11, 21, 10, 0))
    orcamento.clienteNome = 'Maria Souza'
    orcamento.motorId = 'gol-power-1-6'

    salvarRascunho(orcamento)

    expect(carregarRascunho()).toMatchObject({
      clienteNome: 'Maria Souza',
      motorId: 'gol-power-1-6',
    })
  })

  it('descarta serviços desconhecidos e limita quantidades adulteradas', () => {
    const rascunho = sanitizarRascunho({
      versao: 1,
      clienteNome: 'Cliente',
      data: '2026-12-21',
      motorId: 'fire-1-0',
      itens: [
        { servicoId: 'servico-inventado', quantidade: 999, valorUnitario: 10 },
        { servicoId: 'bielas-buchas', quantidade: 999, valorUnitario: -50 },
      ],
      detalhesBloco: {},
      detalhesVirabrequim: {},
    })

    expect(rascunho?.itens).toEqual([
      { servicoId: 'bielas-buchas', quantidade: 16, valorUnitario: null },
    ])
  })
})
