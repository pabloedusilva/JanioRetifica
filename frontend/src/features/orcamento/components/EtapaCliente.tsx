import { CalendarDays, Phone, UserRound } from 'lucide-react'
import { Campo } from '../../../components/ui/Campo'
import type { ErrosOrcamento, OrcamentoRascunho } from '../../../domain/orcamento/tipos'
import { normalizarTelefone, normalizarTexto } from '../../../domain/orcamento/validacao'

interface EtapaClienteProps {
  orcamento: OrcamentoRascunho
  erros: ErrosOrcamento
  atualizar: (alteracao: Partial<OrcamentoRascunho>) => void
}

/** Primeira etapa do atendimento: identificação do cliente e data do orçamento. */
export function EtapaCliente({ orcamento, erros, atualizar }: EtapaClienteProps) {
  return (
    <section aria-labelledby="titulo-cliente">
      <div className="etapa__cabecalho">
        <h1 id="titulo-cliente">Quem é o cliente?</h1>
        <p>Informe o nome e confira a data. O telefone é opcional, mas ajuda no contato posterior.</p>
      </div>

      <div className="grade-campos">
        <Campo
          id="cliente-nome"
          rotulo="Nome do cliente"
          value={orcamento.clienteNome}
          onChange={(evento) =>
            atualizar({ clienteNome: normalizarTexto(evento.target.value, 100) })
          }
          placeholder="Ex.: Carlos Silva"
          autoComplete="name"
          autoFocus
          maxLength={100}
          erro={erros.clienteNome}
          icone={<UserRound size={19} />}
        />
        <Campo
          id="orcamento-data"
          rotulo="Data do orçamento"
          type="date"
          value={orcamento.data}
          onChange={(evento) => atualizar({ data: evento.target.value })}
          erro={erros.data}
          icone={<CalendarDays size={19} />}
        />
        <Campo
          id="cliente-telefone"
          rotulo="Telefone ou WhatsApp (opcional)"
          type="tel"
          inputMode="tel"
          value={orcamento.clienteTelefone}
          onChange={(evento) =>
            atualizar({ clienteTelefone: normalizarTelefone(evento.target.value) })
          }
          placeholder="(00) 00000-0000"
          autoComplete="tel"
          maxLength={20}
          erro={erros.clienteTelefone}
          icone={<Phone size={19} />}
        />
      </div>
    </section>
  )
}
