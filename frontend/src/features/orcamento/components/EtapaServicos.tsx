import { Check, CircleDot, Cog, Cylinder, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  GRUPOS_SERVICOS,
  MEDIDAS_BLOCO,
  MEDIDAS_VIRABREQUIM,
  SERVICOS,
} from '../../../domain/orcamento/catalogo'
import type {
  ErrosOrcamento,
  GrupoServicoId,
  ItemOrcamento,
  MedidaBloco,
  OrcamentoRascunho,
  ServicoCatalogo,
} from '../../../domain/orcamento/tipos'
import { converterValorMonetario, valorParaCampo } from '../../../utils/formatacao'

interface EtapaServicosProps {
  orcamento: OrcamentoRascunho
  erros: ErrosOrcamento
  atualizar: (alteracao: Partial<OrcamentoRascunho>) => void
}

const ICONES_GRUPOS: Record<GrupoServicoId, typeof Cog> = {
  cabecote: Cog,
  bloco: Cylinder,
  bielas: Wrench,
  virabrequim: CircleDot,
}

interface ItemServicoProps {
  servico: ServicoCatalogo
  item?: ItemOrcamento | undefined
  alternar: (servico: ServicoCatalogo, selecionado: boolean) => void
  atualizarItem: (servicoId: string, alteracao: Partial<ItemOrcamento>) => void
}

/**
 * Linha de serviço com seleção, quantidade e valor opcional.
 * Quantidade e preço só aparecem depois da seleção para manter a lista limpa.
 */
function ItemServico({ servico, item, alternar, atualizarItem }: ItemServicoProps) {
  const selecionado = Boolean(item)
  const [valorTexto, setValorTexto] = useState(() => valorParaCampo(item?.valorUnitario ?? null))

  useEffect(() => {
    if (!selecionado) setValorTexto('')
  }, [selecionado])

  return (
    <div className={`servico${selecionado ? ' selecionado' : ''}`}>
      <div className="servico__linha">
        <label className="servico__selecao">
          <input
            type="checkbox"
            checked={selecionado}
            onChange={(evento) => alternar(servico, evento.target.checked)}
          />
          <span className="caixa-selecao" aria-hidden="true">
            <Check size={16} strokeWidth={3} />
          </span>
          <span className="servico__textos">
            <strong>{servico.nome}</strong>
            <small>{servico.descricao}</small>
          </span>
        </label>
      </div>

      {item && (
        <div className="servico__detalhes">
          {servico.possuiQuantidade && (
            <label className="entrada-quantidade">
              Quantidade{servico.unidadeQuantidade ? ` (${servico.unidadeQuantidade})` : ''}
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={servico.quantidadeMaxima}
                step={1}
                value={item.quantidade}
                onChange={(evento) => {
                  const quantidade = Number(evento.target.value)
                  atualizarItem(servico.id, {
                    quantidade: Number.isFinite(quantidade)
                      ? Math.min(servico.quantidadeMaxima, Math.max(1, Math.trunc(quantidade)))
                      : 1,
                  })
                }}
              />
            </label>
          )}

          <label className="entrada-valor">
            Valor {servico.possuiQuantidade ? 'unitário' : 'do serviço'} (opcional)
            <input
              type="text"
              inputMode="decimal"
              value={valorTexto}
              placeholder="R$ 0,00"
              onChange={(evento) => {
                const texto = evento.target.value.replace(/[^\d,.-]/g, '').slice(0, 16)
                setValorTexto(texto)
                atualizarItem(servico.id, {
                  valorUnitario: converterValorMonetario(texto),
                })
              }}
              onBlur={() => setValorTexto(valorParaCampo(item.valorUnitario))}
            />
          </label>
        </div>
      )}
    </div>
  )
}

/** Terceira etapa: serviços agrupados por conjunto do motor. */
export function EtapaServicos({ orcamento, erros, atualizar }: EtapaServicosProps) {
  const alternarServico = (servico: ServicoCatalogo, selecionado: boolean) => {
    const itens = selecionado
      ? [
          ...orcamento.itens,
          {
            servicoId: servico.id,
            quantidade: servico.quantidadePadrao,
            valorUnitario: null,
          },
        ]
      : orcamento.itens.filter((item) => item.servicoId !== servico.id)
    atualizar({ itens })
  }

  const atualizarItem = (servicoId: string, alteracao: Partial<ItemOrcamento>) => {
    atualizar({
      itens: orcamento.itens.map((item) =>
        item.servicoId === servicoId ? { ...item, ...alteracao } : item,
      ),
    })
  }

  const possuiServico = (servicoId: string) =>
    orcamento.itens.some((item) => item.servicoId === servicoId)

  const atualizarQuantidadeBloco = (
    campo: 'cilindrosParaEncamisar' | 'cilindrosParaCortar',
    valor: string,
  ) => {
    const numero = Number(valor)
    atualizar({
      detalhesBloco: {
        ...orcamento.detalhesBloco,
        [campo]: Number.isFinite(numero)
          ? Math.min(16, Math.max(campo === 'cilindrosParaCortar' ? 0 : 1, Math.trunc(numero)))
          : campo === 'cilindrosParaCortar'
            ? 0
            : 1,
      },
    })
  }

  return (
    <section aria-labelledby="titulo-servicos">
      <div className="etapa__cabecalho">
        <h2 id="titulo-servicos">O que será feito?</h2>
        <p>
          Selecione os serviços de cada conjunto. Quando houver quantidade, o campo aparece
          logo abaixo do item selecionado.
        </p>
      </div>

      {erros.servicos && (
        <p className="alerta-erro" role="alert" style={{ marginBottom: '1rem' }}>
          {erros.servicos}
        </p>
      )}

      <div className="grupos-servicos">
        {GRUPOS_SERVICOS.map((grupo) => {
          const Icone = ICONES_GRUPOS[grupo.id]
          const servicos = SERVICOS.filter((servico) => servico.grupoId === grupo.id)
          const selecionados = orcamento.itens.filter((item) =>
            servicos.some((servico) => servico.id === item.servicoId),
          ).length

          return (
            <section className="grupo-servicos" key={grupo.id} aria-labelledby={`grupo-${grupo.id}`}>
              <header className="grupo-servicos__cabecalho">
                <span className="grupo-servicos__icone" aria-hidden="true">
                  <Icone size={22} />
                </span>
                <div>
                  <h3 id={`grupo-${grupo.id}`}>{grupo.nome}</h3>
                  <p>{grupo.descricao}</p>
                </div>
                {selecionados > 0 && (
                  <span className="grupo-servicos__contador">
                    {selecionados} {selecionados === 1 ? 'item' : 'itens'}
                  </span>
                )}
              </header>

              <div className="lista-servicos">
                {servicos.map((servico) => (
                  <ItemServico
                    key={servico.id}
                    servico={servico}
                    item={orcamento.itens.find((item) => item.servicoId === servico.id)}
                    alternar={alternarServico}
                    atualizarItem={atualizarItem}
                  />
                ))}
              </div>

              {grupo.id === 'bloco' &&
                (possuiServico('bloco-retificar-cilindros') ||
                  possuiServico('bloco-encamisamento')) && (
                  <div className="detalhes-especiais">
                    {possuiServico('bloco-retificar-cilindros') && (
                      <fieldset className="grupo-opcoes">
                        <legend>Medida da retífica dos cilindros</legend>
                        <div className="opcoes-medida">
                          {MEDIDAS_BLOCO.map((medida) => (
                            <label className="opcao-medida" key={medida.valor}>
                              <input
                                type="radio"
                                name="medida-bloco"
                                value={medida.valor}
                                checked={orcamento.detalhesBloco.medidaRetifica === medida.valor}
                                onChange={() =>
                                  atualizar({
                                    detalhesBloco: {
                                      ...orcamento.detalhesBloco,
                                      medidaRetifica: medida.valor as MedidaBloco,
                                    },
                                  })
                                }
                              />
                              <span>{medida.rotulo}</span>
                            </label>
                          ))}
                        </div>
                        {erros.medidaBloco && (
                          <p className="campo__erro" role="alert" style={{ marginTop: '0.6rem' }}>
                            {erros.medidaBloco}
                          </p>
                        )}
                      </fieldset>
                    )}

                    {possuiServico('bloco-encamisamento') && (
                      <>
                        <div className="grade-detalhes">
                          <label className="entrada-quantidade">
                            Cilindros para encamisar
                            <input
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={16}
                              step={1}
                              value={orcamento.detalhesBloco.cilindrosParaEncamisar}
                              onChange={(evento) =>
                                atualizarQuantidadeBloco(
                                  'cilindrosParaEncamisar',
                                  evento.target.value,
                                )
                              }
                            />
                          </label>
                          <label className="entrada-quantidade">
                            Cilindros para cortar
                            <input
                              type="number"
                              inputMode="numeric"
                              min={0}
                              max={16}
                              step={1}
                              value={orcamento.detalhesBloco.cilindrosParaCortar}
                              onChange={(evento) =>
                                atualizarQuantidadeBloco(
                                  'cilindrosParaCortar',
                                  evento.target.value,
                                )
                              }
                            />
                          </label>
                        </div>
                        {erros.encamisamento && (
                          <p className="campo__erro" role="alert">
                            {erros.encamisamento}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

              {grupo.id === 'virabrequim' && possuiServico('virabrequim-retificar') && (
                <div className="detalhes-especiais">
                  <div className="grade-detalhes">
                    <label className="entrada-valor">
                      Medida do fixo
                      <input
                        type="text"
                        list="medidas-virabrequim"
                        value={orcamento.detalhesVirabrequim.medidaFixo}
                        placeholder="Ex.: 0,25"
                        maxLength={20}
                        onChange={(evento) =>
                          atualizar({
                            detalhesVirabrequim: {
                              ...orcamento.detalhesVirabrequim,
                              medidaFixo: evento.target.value.slice(0, 20),
                            },
                          })
                        }
                      />
                    </label>
                    <label className="entrada-valor">
                      Medida do móvel
                      <input
                        type="text"
                        list="medidas-virabrequim"
                        value={orcamento.detalhesVirabrequim.medidaMovel}
                        placeholder="Ex.: 0,50"
                        maxLength={20}
                        onChange={(evento) =>
                          atualizar({
                            detalhesVirabrequim: {
                              ...orcamento.detalhesVirabrequim,
                              medidaMovel: evento.target.value.slice(0, 20),
                            },
                          })
                        }
                      />
                    </label>
                  </div>
                  <datalist id="medidas-virabrequim">
                    {MEDIDAS_VIRABREQUIM.map((medida) => (
                      <option key={medida} value={medida} />
                    ))}
                  </datalist>
                  {erros.medidasVirabrequim && (
                    <p className="campo__erro" role="alert">
                      {erros.medidasVirabrequim}
                    </p>
                  )}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </section>
  )
}
