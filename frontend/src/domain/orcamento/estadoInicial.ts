import { dataHojeISO } from '../../utils/datas'
import type { OrcamentoRascunho } from './tipos'

/** Cria um rascunho limpo já com a data local do atendimento preenchida. */
export function criarOrcamentoInicial(agora = new Date()): OrcamentoRascunho {
  return {
    versao: 1,
    clienteNome: '',
    clienteTelefone: '',
    data: dataHojeISO(agora),
    motorId: '',
    motorPersonalizado: '',
    itens: [],
    detalhesBloco: {
      medidaRetifica: '',
      cilindrosParaEncamisar: 1,
      cilindrosParaCortar: 1,
    },
    detalhesVirabrequim: {
      medidaFixo: '',
      medidaMovel: '',
    },
    observacoes: '',
    atualizadoEm: agora.toISOString(),
  }
}
