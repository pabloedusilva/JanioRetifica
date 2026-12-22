import { CarFront, Check } from 'lucide-react'
import { Campo } from '../../../components/ui/Campo'
import { MOTOR_PERSONALIZADO_ID, MOTORES } from '../../../domain/orcamento/catalogo'
import type { ErrosOrcamento, OrcamentoRascunho } from '../../../domain/orcamento/tipos'
import { normalizarTexto } from '../../../domain/orcamento/validacao'

interface EtapaMotorProps {
  orcamento: OrcamentoRascunho
  erros: ErrosOrcamento
  atualizar: (alteracao: Partial<OrcamentoRascunho>) => void
}

/** Segunda etapa: seleção rápida dos motores mais comuns ou descrição livre. */
export function EtapaMotor({ orcamento, erros, atualizar }: EtapaMotorProps) {
  const personalizado = orcamento.motorId === MOTOR_PERSONALIZADO_ID

  return (
    <section aria-labelledby="titulo-motor">
      <div className="etapa__cabecalho">
        <h2 id="titulo-motor">Qual é o motor?</h2>
        <p>Escolha um dos motores atendidos com frequência ou informe outro carro e motor.</p>
      </div>

      <div className="grade-motores" role="radiogroup" aria-label="Modelo do motor">
        {MOTORES.map((motor) => {
          const selecionado = orcamento.motorId === motor.id
          return (
            <button
              key={motor.id}
              type="button"
              className={`opcao-motor${selecionado ? ' selecionada' : ''}`}
              role="radio"
              aria-checked={selecionado}
              onClick={() => atualizar({ motorId: motor.id })}
            >
              <small>{motor.familia}</small>
              <strong>{motor.nome}</strong>
              <span className="opcao-motor__marcador" aria-hidden="true">
                <Check size={15} strokeWidth={3} />
              </span>
            </button>
          )
        })}

        <button
          type="button"
          className={`opcao-motor${personalizado ? ' selecionada' : ''}`}
          role="radio"
          aria-checked={personalizado}
          onClick={() => atualizar({ motorId: MOTOR_PERSONALIZADO_ID })}
        >
          <small>Outro modelo</small>
          <strong>Personalizado</strong>
          <span className="opcao-motor__marcador" aria-hidden="true">
            <Check size={15} strokeWidth={3} />
          </span>
        </button>
      </div>

      {personalizado && (
        <div className="motor-personalizado">
          <Campo
            id="motor-personalizado"
            rotulo="Nome do carro ou do motor"
            value={orcamento.motorPersonalizado}
            onChange={(evento) =>
              atualizar({
                motorPersonalizado: normalizarTexto(evento.target.value, 100),
              })
            }
            placeholder="Ex.: Palio Weekend 1.6 16v"
            autoFocus
            maxLength={100}
            erro={erros.motor}
            icone={<CarFront size={19} />}
          />
        </div>
      )}

      {!personalizado && erros.motor && (
        <p className="alerta-erro" role="alert" style={{ marginTop: '1rem' }}>
          {erros.motor}
        </p>
      )}
    </section>
  )
}
