import { MOTOR_PERSONALIZADO_ID, MOTORES, obterServico } from './catalogo'
import type { ErrosOrcamento, OrcamentoRascunho } from './tipos'

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/

/** Remove espaços repetidos sem alterar acentos ou a forma escolhida pelo cliente. */
export function normalizarTexto(valor: string, limite: number): string {
  return valor.replace(/\s+/g, ' ').trimStart().slice(0, limite)
}

/** Mantém apenas caracteres úteis de telefone e limita o tamanho digitado. */
export function normalizarTelefone(valor: string): string {
  return valor.replace(/[^\d()+ -]/g, '').slice(0, 20)
}

/** Confere se a data existe no calendário, e não apenas se possui o formato esperado. */
function dataValida(valor: string): boolean {
  if (!DATA_ISO.test(valor)) return false
  const [ano, mes, dia] = valor.split('-').map(Number)
  const data = new Date(Date.UTC(ano ?? 0, (mes ?? 1) - 1, dia ?? 0))
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === (mes ?? 1) - 1 &&
    data.getUTCDate() === dia
  )
}

function possuiServico(orcamento: OrcamentoRascunho, servicoId: string): boolean {
  return orcamento.itens.some((item) => item.servicoId === servicoId)
}

/**
 * Valida o orçamento inteiro antes da revisão final.
 * A mesma regra poderá ser repetida no backend; o frontend apenas evita que
 * dados incompletos avancem e mostra o problema perto do campo correspondente.
 */
export function validarOrcamento(orcamento: OrcamentoRascunho): ErrosOrcamento {
  const erros: ErrosOrcamento = {}
  const nome = orcamento.clienteNome.trim()
  const telefoneNumeros = orcamento.clienteTelefone.replace(/\D/g, '')

  if (nome.length < 2) erros.clienteNome = 'Informe o nome do cliente.'
  if (nome.length > 100) erros.clienteNome = 'Use no máximo 100 caracteres.'
  if (telefoneNumeros && (telefoneNumeros.length < 10 || telefoneNumeros.length > 13)) {
    erros.clienteTelefone = 'Confira o telefone informado.'
  }
  if (!dataValida(orcamento.data)) erros.data = 'Informe uma data válida.'

  const motorConhecido = MOTORES.some((motor) => motor.id === orcamento.motorId)
  if (!motorConhecido && orcamento.motorId !== MOTOR_PERSONALIZADO_ID) {
    erros.motor = 'Selecione o motor ou escolha a opção personalizada.'
  } else if (
    orcamento.motorId === MOTOR_PERSONALIZADO_ID &&
    orcamento.motorPersonalizado.trim().length < 2
  ) {
    erros.motor = 'Informe o nome do carro ou do motor.'
  }

  if (orcamento.itens.length === 0) {
    erros.servicos = 'Selecione pelo menos um serviço.'
  }

  const ids = new Set<string>()
  for (const item of orcamento.itens) {
    const servico = obterServico(item.servicoId)
    if (!servico || ids.has(item.servicoId)) {
      erros.servicos = 'A lista de serviços contém um item inválido.'
      break
    }
    ids.add(item.servicoId)

    if (
      !Number.isInteger(item.quantidade) ||
      item.quantidade < 1 ||
      item.quantidade > servico.quantidadeMaxima
    ) {
      erros.servicos = `Confira a quantidade de “${servico.nome}”.`
      break
    }
    if (
      item.valorUnitario !== null &&
      (!Number.isFinite(item.valorUnitario) ||
        item.valorUnitario < 0 ||
        item.valorUnitario > 1_000_000)
    ) {
      erros.servicos = `Confira o valor de “${servico.nome}”.`
      break
    }
  }

  if (
    possuiServico(orcamento, 'bloco-retificar-cilindros') &&
    !orcamento.detalhesBloco.medidaRetifica
  ) {
    erros.medidaBloco = 'Selecione a medida da retífica do bloco.'
  }

  if (possuiServico(orcamento, 'bloco-encamisamento')) {
    const { cilindrosParaEncamisar, cilindrosParaCortar } = orcamento.detalhesBloco
    if (
      !Number.isInteger(cilindrosParaEncamisar) ||
      cilindrosParaEncamisar < 1 ||
      cilindrosParaEncamisar > 16 ||
      !Number.isInteger(cilindrosParaCortar) ||
      cilindrosParaCortar < 0 ||
      cilindrosParaCortar > 16
    ) {
      erros.encamisamento = 'Confira as quantidades de cilindros do encamisamento.'
    }
  }

  if (possuiServico(orcamento, 'virabrequim-retificar')) {
    const { medidaFixo, medidaMovel } = orcamento.detalhesVirabrequim
    if (!medidaFixo.trim() || !medidaMovel.trim()) {
      erros.medidasVirabrequim = 'Informe as medidas do fixo e do móvel.'
    }
  }

  if (orcamento.observacoes.length > 1000) {
    erros.observacoes = 'Use no máximo 1.000 caracteres nas observações.'
  }

  return erros
}

/** Valida somente os campos necessários para avançar de uma etapa específica. */
export function validarEtapa(
  orcamento: OrcamentoRascunho,
  etapa: number,
): ErrosOrcamento {
  const erros = validarOrcamento(orcamento)
  if (etapa === 0) {
    return {
      ...(erros.clienteNome ? { clienteNome: erros.clienteNome } : {}),
      ...(erros.clienteTelefone ? { clienteTelefone: erros.clienteTelefone } : {}),
      ...(erros.data ? { data: erros.data } : {}),
    }
  }
  if (etapa === 1) return erros.motor ? { motor: erros.motor } : {}
  if (etapa === 2) {
    return {
      ...(erros.servicos ? { servicos: erros.servicos } : {}),
      ...(erros.medidaBloco ? { medidaBloco: erros.medidaBloco } : {}),
      ...(erros.encamisamento ? { encamisamento: erros.encamisamento } : {}),
      ...(erros.medidasVirabrequim
        ? { medidasVirabrequim: erros.medidasVirabrequim }
        : {}),
    }
  }
  return erros
}
