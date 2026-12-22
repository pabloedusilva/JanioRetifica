import { ArrowLeft, ArrowRight, Check, Home, LoaderCircle, Printer, Share2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Marca } from '../components/layout/Marca'
import { Rodape } from '../components/layout/Rodape'
import type {
  ErrosOrcamento,
  OrcamentoFinalizado,
} from '../domain/orcamento/tipos'
import { validarEtapa, validarOrcamento } from '../domain/orcamento/validacao'
import { DocumentoImpressao } from '../features/orcamento/components/DocumentoImpressao'
import { EtapaCliente } from '../features/orcamento/components/EtapaCliente'
import { EtapaMotor } from '../features/orcamento/components/EtapaMotor'
import { EtapaResumo } from '../features/orcamento/components/EtapaResumo'
import { EtapaServicos } from '../features/orcamento/components/EtapaServicos'
import { ProgressoEtapas } from '../features/orcamento/components/ProgressoEtapas'
import { TelaInicial } from '../features/orcamento/components/TelaInicial'
import { TelaSucesso } from '../features/orcamento/components/TelaSucesso'
import { montarTextoOrcamento } from '../features/orcamento/resumoOrcamento'
import { useRascunhoOrcamento } from '../hooks/useRascunhoOrcamento'
import { finalizarOrcamento } from '../services/api/orcamentosApi'

type Tela = 'inicio' | 'fluxo' | 'sucesso'

/**
 * Coordena a navegação do atendimento sem misturar regras de domínio com a tela.
 * O rascunho é preservado localmente; a finalização usa a API somente quando
 * um endereço público válido estiver configurado no ambiente.
 */
export default function App() {
  const {
    orcamento,
    atualizar,
    possuiRascunho,
    iniciarNovo,
    continuarRascunho,
    concluirEdicao,
  } = useRascunhoOrcamento()
  const [tela, setTela] = useState<Tela>('inicio')
  const [etapa, setEtapa] = useState(0)
  const [erros, setErros] = useState<ErrosOrcamento>({})
  const [perguntandoRascunho, setPerguntandoRascunho] = useState(false)
  const [finalizando, setFinalizando] = useState(false)
  const [erroFinalizacao, setErroFinalizacao] = useState('')
  const [mensagemCompartilhamento, setMensagemCompartilhamento] = useState('')
  const [finalizado, setFinalizado] = useState<OrcamentoFinalizado | null>(null)
  const tituloRef = useRef<HTMLDivElement>(null)

  const documentoAtual = useMemo(
    () => finalizado ?? orcamento,
    [finalizado, orcamento],
  )

  useEffect(() => {
    if (tela === 'fluxo') {
      tituloRef.current?.scrollIntoView({ block: 'start' })
    }
  }, [etapa, tela])

  const abrirFluxo = useCallback(() => {
    setEtapa(0)
    setErros({})
    setErroFinalizacao('')
    setMensagemCompartilhamento('')
    setTela('fluxo')
  }, [])

  const iniciarAtendimento = () => {
    if (possuiRascunho) {
      setPerguntandoRascunho(true)
      return
    }
    iniciarNovo()
    abrirFluxo()
  }

  const avancar = () => {
    const errosEtapa = validarEtapa(orcamento, etapa)
    setErros(errosEtapa)
    if (Object.keys(errosEtapa).length > 0) return
    setEtapa((atual) => Math.min(3, atual + 1))
  }

  const voltar = () => {
    setErros({})
    if (etapa === 0) {
      setTela('inicio')
      return
    }
    setEtapa((atual) => atual - 1)
  }

  const finalizar = async () => {
    const errosCompletos = validarOrcamento(orcamento)
    setErros(errosCompletos)
    if (Object.keys(errosCompletos).length > 0) {
      setErroFinalizacao('Confira os campos destacados antes de finalizar.')
      return
    }

    setFinalizando(true)
    setErroFinalizacao('')
    try {
      const resultado = await finalizarOrcamento(orcamento)
      setFinalizado(resultado)
      concluirEdicao()
      setTela('sucesso')
    } catch {
      setErroFinalizacao(
        'Não foi possível enviar o orçamento para a API. O rascunho continua salvo neste aparelho.',
      )
    } finally {
      setFinalizando(false)
    }
  }

  const compartilhar = async () => {
    const texto = montarTextoOrcamento(documentoAtual)
    setMensagemCompartilhamento('')

    try {
      if (navigator.share) {
        await navigator.share({ title: 'Orçamento - Jânio Retífica', text: texto })
        return
      }
      await navigator.clipboard.writeText(texto)
      setMensagemCompartilhamento('Orçamento copiado. Agora é só colar onde quiser enviar.')
    } catch (erro) {
      if (erro instanceof DOMException && erro.name === 'AbortError') return
      setMensagemCompartilhamento('Não foi possível compartilhar automaticamente neste aparelho.')
    }
  }

  const criarOutro = () => {
    setFinalizado(null)
    iniciarNovo()
    abrirFluxo()
  }

  return (
    <div className="aplicativo">
      {tela === 'inicio' && <TelaInicial aoIniciar={iniciarAtendimento} />}

      {tela === 'fluxo' && (
        <>
          <header className="cabecalho-fluxo">
            <div className="cabecalho-fluxo__conteudo">
              <Marca compacta />
              <button
                type="button"
                className="botao-voltar-inicio"
                onClick={() => setTela('inicio')}
              >
                <Home size={17} aria-hidden="true" />
                Início
              </button>
            </div>
          </header>

          <main className="pagina-orcamento" ref={tituloRef}>
            <ProgressoEtapas etapaAtual={etapa} />

            <div className="cartao-etapa">
              {etapa === 0 && (
                <EtapaCliente orcamento={orcamento} erros={erros} atualizar={atualizar} />
              )}
              {etapa === 1 && (
                <EtapaMotor orcamento={orcamento} erros={erros} atualizar={atualizar} />
              )}
              {etapa === 2 && (
                <EtapaServicos orcamento={orcamento} erros={erros} atualizar={atualizar} />
              )}
              {etapa === 3 && (
                <EtapaResumo orcamento={orcamento} erros={erros} atualizar={atualizar} />
              )}

              {erroFinalizacao && (
                <p className="alerta-erro" role="alert" style={{ marginTop: '1.2rem' }}>
                  {erroFinalizacao}
                </p>
              )}
              {mensagemCompartilhamento && etapa === 3 && (
                <p className="alerta-erro" role="status" style={{ marginTop: '1.2rem' }}>
                  {mensagemCompartilhamento}
                </p>
              )}

              <div className="acoes-etapa">
                <button type="button" className="botao botao--secundario" onClick={voltar}>
                  <ArrowLeft size={19} aria-hidden="true" />
                  Voltar
                </button>

                <div className="acoes-etapa__grupo">
                  {etapa === 3 && (
                    <>
                      <button
                        type="button"
                        className="botao botao--secundario"
                        onClick={() => window.print()}
                      >
                        <Printer size={19} aria-hidden="true" />
                        Imprimir
                      </button>
                      <button
                        type="button"
                        className="botao botao--secundario"
                        onClick={compartilhar}
                      >
                        <Share2 size={19} aria-hidden="true" />
                        Compartilhar
                      </button>
                    </>
                  )}

                  {etapa < 3 ? (
                    <button type="button" className="botao botao--principal" onClick={avancar}>
                      Continuar
                      <ArrowRight size={19} aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="botao botao--dourado"
                      onClick={finalizar}
                      disabled={finalizando}
                    >
                      {finalizando ? (
                        <LoaderCircle size={19} aria-hidden="true" />
                      ) : (
                        <Check size={19} aria-hidden="true" />
                      )}
                      {finalizando ? 'Finalizando...' : 'Finalizar orçamento'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </main>
        </>
      )}

      {tela === 'sucesso' && finalizado && (
        <TelaSucesso
          orcamento={finalizado}
          mensagemCompartilhamento={mensagemCompartilhamento}
          aoImprimir={() => window.print()}
          aoCompartilhar={compartilhar}
          aoCriarNovo={criarOutro}
        />
      )}

      <Rodape />
      <DocumentoImpressao orcamento={documentoAtual} />

      {perguntandoRascunho && (
        <div className="dialogo-fundo" role="presentation">
          <section
            className="dialogo"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-rascunho"
          >
            <h2 id="titulo-rascunho">Existe um orçamento em andamento</h2>
            <p>
              Você pode continuar de onde parou ou começar um orçamento novo. Ao começar um novo,
              o rascunho salvo neste aparelho será substituído.
            </p>
            <div className="dialogo__acoes">
              <button
                type="button"
                className="botao botao--principal"
                autoFocus
                onClick={() => {
                  setPerguntandoRascunho(false)
                  continuarRascunho()
                  abrirFluxo()
                }}
              >
                Continuar rascunho
              </button>
              <button
                type="button"
                className="botao botao--secundario"
                onClick={() => {
                  setPerguntandoRascunho(false)
                  iniciarNovo()
                  abrirFluxo()
                }}
              >
                Começar um novo
              </button>
              <button
                type="button"
                className="botao botao--texto"
                onClick={() => setPerguntandoRascunho(false)}
              >
                Cancelar
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
