/**
 * Contratos do orçamento compartilhados pela interface, pelo rascunho local
 * e pela futura integração com a API. Os identificadores são estáveis para
 * que uma alteração de texto na tela não quebre registros já salvos.
 */
export type GrupoServicoId = 'cabecote' | 'bloco' | 'bielas' | 'virabrequim'

export type MedidaBloco = '0.40' | '0.50' | '0.60' | '1.00'

export interface MotorCatalogo {
  id: string
  nome: string
  familia: string
}

export interface ServicoCatalogo {
  id: string
  grupoId: GrupoServicoId
  nome: string
  descricao: string
  /** Indica se a oficina precisa informar quantas unidades serão executadas. */
  possuiQuantidade: boolean
  quantidadePadrao: number
  quantidadeMaxima: number
  unidadeQuantidade?: string
}

export interface GrupoServico {
  id: GrupoServicoId
  nome: string
  descricao: string
}

export interface ItemOrcamento {
  servicoId: string
  quantidade: number
  /** Valor unitário opcional enquanto a tabela de preços não está no backend. */
  valorUnitario: number | null
}

export interface DetalhesBloco {
  medidaRetifica: MedidaBloco | ''
  cilindrosParaEncamisar: number
  cilindrosParaCortar: number
}

export interface DetalhesVirabrequim {
  medidaFixo: string
  medidaMovel: string
}

export interface OrcamentoRascunho {
  versao: 1
  clienteNome: string
  clienteTelefone: string
  data: string
  motorId: string
  motorPersonalizado: string
  itens: ItemOrcamento[]
  detalhesBloco: DetalhesBloco
  detalhesVirabrequim: DetalhesVirabrequim
  observacoes: string
  atualizadoEm: string
}

export interface OrcamentoFinalizado extends OrcamentoRascunho {
  id: string
  criadoEm: string
  total: number
  origem: 'local' | 'api'
}

export interface ErrosOrcamento {
  clienteNome?: string
  clienteTelefone?: string
  data?: string
  motor?: string
  servicos?: string
  medidaBloco?: string
  encamisamento?: string
  medidasVirabrequim?: string
  observacoes?: string
}
