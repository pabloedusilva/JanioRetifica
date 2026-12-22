import { calcularTotal } from './calculos'
import { criarOrcamentoInicial } from './estadoInicial'
import { validarOrcamento } from './validacao'

/** Monta um orçamento válido e permite que cada teste altere só o ponto analisado. */
function orcamentoValido() {
  const orcamento = criarOrcamentoInicial(new Date(2026, 11, 21, 10, 0))
  orcamento.clienteNome = 'Carlos Silva'
  orcamento.motorId = 'fire-1-4'
  orcamento.itens = [
    { servicoId: 'bloco-retificar-cilindros', quantidade: 1, valorUnitario: 800 },
    { servicoId: 'bielas-buchas', quantidade: 4, valorUnitario: 75 },
  ]
  orcamento.detalhesBloco.medidaRetifica = '0.50'
  return orcamento
}

describe('regras do orçamento', () => {
  it('calcula o total considerando quantidade e valor unitário', () => {
    expect(calcularTotal(orcamentoValido())).toBe(1100)
  })

  it('aceita um orçamento completo', () => {
    expect(validarOrcamento(orcamentoValido())).toEqual({})
  })

  it('exige medida quando a retífica do bloco é selecionada', () => {
    const orcamento = orcamentoValido()
    orcamento.detalhesBloco.medidaRetifica = ''

    expect(validarOrcamento(orcamento).medidaBloco).toBeTruthy()
  })

  it('exige medidas do fixo e do móvel na retífica do virabrequim', () => {
    const orcamento = orcamentoValido()
    orcamento.itens = [
      { servicoId: 'virabrequim-retificar', quantidade: 1, valorUnitario: null },
    ]

    expect(validarOrcamento(orcamento).medidasVirabrequim).toBeTruthy()

    orcamento.detalhesVirabrequim = { medidaFixo: '0,25', medidaMovel: '0,50' }
    expect(validarOrcamento(orcamento)).toEqual({})
  })

  it('valida as quantidades do encamisamento', () => {
    const orcamento = orcamentoValido()
    orcamento.itens = [
      { servicoId: 'bloco-encamisamento', quantidade: 1, valorUnitario: null },
    ]
    orcamento.detalhesBloco.cilindrosParaEncamisar = 0

    expect(validarOrcamento(orcamento).encamisamento).toBeTruthy()
  })
})
