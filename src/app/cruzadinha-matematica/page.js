'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Trophy,
  LayoutGrid,
  Heart,
  Lightbulb,
  RotateCcw,
  Grid3X3,
  Sparkles,

} from 'lucide-react'
import useSound from 'use-sound'
import { FASES_CRUZADINHA } from './fasesCruzadinha'
import TecladoNumerico from './TecladoNumerico'
import ModalSelecionarFase from './ModalSelecionarFase'

export default function CruzadinhaMatematicaPage() {
  const [faseIndex, setFaseIndex] = useState(0)
  const [respostas, setRespostas] = useState({})
  const [statusCelulas, setStatusCelulas] = useState({})
  const [celulaSelecionada, setCelulaSelecionada] = useState(null)
  const [vidas, setVidas] = useState(3)
  const [dicasRestantes, setDicasRestantes] = useState(2)
  const [vitoria, setVitoria] = useState(false)
  const [derrota, setDerrota] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [modalFasesAberto, setModalFasesAberto] = useState(false)
  const [fasesConcluidas, setFasesConcluidas] = useState([])

  // Efeitos sonoros da pasta public/
  const [tocarClick] = useSound('/click.mp3', { volume: isMuted ? 0 : 0.5 })
  const [tocarAcerto] = useSound('/acerto.mp3', { volume: isMuted ? 0 : 0.7 })
  const [tocarErro] = useSound('/erro.mp3', { volume: isMuted ? 0 : 0.6 })
  const [tocarVitoria] = useSound('/tesouro.mp3', { volume: isMuted ? 0 : 0.8 })

  const faseAtual = FASES_CRUZADINHA[faseIndex]
  const totalFases = FASES_CRUZADINHA.length

  const iniciarFase = useCallback((index) => {
    const novaFase = FASES_CRUZADINHA[index]
    setFaseIndex(index)
    setRespostas({})
    setStatusCelulas({})
    setVidas(3)
    setDicasRestantes(2)
    setVitoria(false)
    setDerrota(false)

    for (let r = 0; r < novaFase.grade.length; r++) {
      for (let c = 0; c < novaFase.grade[r].length; c++) {
        if (novaFase.grade[r][c]?.tipo === 'input') {
          setCelulaSelecionada(`${r}-${c}`)
          return
        }
      }
    }
    setCelulaSelecionada(null)
  }, [])

  useEffect(() => {
    iniciarFase(0)
  }, [iniciarFase])

  const handleDigitar = useCallback(
    (digito) => {
      if (!celulaSelecionada || vitoria || derrota) return
      if (statusCelulas[celulaSelecionada] === 'correto') return

      tocarClick()
      setRespostas((prev) => {
        const atual = prev[celulaSelecionada] || ''
        if (atual.length >= 3) return prev
        return { ...prev, [celulaSelecionada]: atual + digito }
      })

      setStatusCelulas((prev) => {
        if (prev[celulaSelecionada] === 'erro') {
          const novo = { ...prev }
          delete novo[celulaSelecionada]
          return novo
        }
        return prev
      })
    },
    [celulaSelecionada, vitoria, derrota, statusCelulas, tocarClick]
  )

  const handleApagar = useCallback(() => {
    if (!celulaSelecionada || vitoria || derrota) return
    if (statusCelulas[celulaSelecionada] === 'correto') return

    tocarClick()
    setRespostas((prev) => {
      const atual = prev[celulaSelecionada] || ''
      return { ...prev, [celulaSelecionada]: atual.slice(0, -1) }
    })
  }, [celulaSelecionada, vitoria, derrota, statusCelulas, tocarClick])

  const handleVerificar = useCallback(() => {
    if (vitoria || derrota) return

    const novoStatus = { ...statusCelulas }
    let houveErro = false
    let totalInputs = 0
    let totalCorretos = 0

    faseAtual.grade.forEach((linha, r) => {
      linha.forEach((celula, c) => {
        if (celula?.tipo === 'input') {
          totalInputs++
          const chave = `${r}-${c}`
          const valorDigitado = (respostas[chave] || '').trim()

          if (valorDigitado === celula.resposta) {
            novoStatus[chave] = 'correto'
            totalCorretos++
          } else if (valorDigitado !== '') {
            novoStatus[chave] = 'erro'
            houveErro = true
          }
        }
      })
    })

    setStatusCelulas(novoStatus)

    if (totalCorretos === totalInputs) {
      tocarVitoria()
      setVitoria(true)
      setFasesConcluidas((prev) =>
        prev.includes(faseAtual.id) ? prev : [...prev, faseAtual.id]
      )
    } else if (houveErro) {
      tocarErro()
      setVidas((prev) => {
        const novasVidas = prev - 1
        if (novasVidas <= 0) setDerrota(true)
        return novasVidas
      })
    } else {
      tocarAcerto()
    }
  }, [
    faseAtual,
    respostas,
    statusCelulas,
    vitoria,
    derrota,
    tocarVitoria,
    tocarErro,
    tocarAcerto,
  ])

  const handleUsarDica = () => {
    if (dicasRestantes <= 0 || vitoria || derrota) return

    let alvo = celulaSelecionada
    if (!alvo || statusCelulas[alvo] === 'correto') {
      alvo = null
      for (let r = 0; r < faseAtual.grade.length; r++) {
        for (let c = 0; c < faseAtual.grade[r].length; c++) {
          const chave = `${r}-${c}`
          if (
            faseAtual.grade[r][c]?.tipo === 'input' &&
            statusCelulas[chave] !== 'correto'
          ) {
            alvo = chave
            break
          }
        }
        if (alvo) break
      }
    }

    if (!alvo) return

    tocarAcerto()
    const [r, c] = alvo.split('-').map(Number)
    const respostaCerta = faseAtual.grade[r][c].resposta

    setRespostas((prev) => ({ ...prev, [alvo]: respostaCerta }))
    setStatusCelulas((prev) => ({ ...prev, [alvo]: 'correto' }))
    setDicasRestantes((prev) => prev - 1)
  }

  // Suporte ao teclado físico
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigitar(e.key)
      } else if (e.key === 'Backspace') {
        handleApagar()
      } else if (e.key === 'Enter') {
        handleVerificar()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleDigitar, handleApagar, handleVerificar])

  return (
    <div className="fixed inset-0 bg-[#111] flex items-center justify-center p-0 md:p-6 z-50">
      {/* Fundo do Céu no Desktop */}
      <img
        src="/fundo-ceu.png"
        className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none z-0"
        alt="Fundo Céu"
      />

      {/* Moldura de Celular Virtual */}
      <div className="relative z-10 w-full h-full md:w-[440px] md:h-[90vh] md:max-h-[860px] md:rounded-[40px] md:border-[12px] border-[#1A1A1A] overflow-hidden bg-[#F9F6F0] shadow-[0_0_60px_rgba(0,0,0,0.6)] flex flex-col">
        {/* HEADER */}
        <header className="flex-none w-full p-3.5 flex items-center justify-between z-30 bg-[#1A1A1A] border-b-4 border-black">
          <button
            type="button"
            onClick={() => (window.location.href = '/painel-fundamental')}
            className="p-2 bg-white border-2 border-[#1A1A1A] rounded-xl font-black uppercase text-xs flex items-center gap-1 shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100 cursor-pointer"
          >
            <ArrowLeft size={16} /> Sair
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                tocarClick()
                setIsMuted(!isMuted)
              }}
              className="p-2 bg-white border-2 border-[#1A1A1A] rounded-xl shadow-[2px_2px_0px_0px_#000] cursor-pointer"
            >
              {isMuted ? (
                <VolumeX size={16} className="text-red-500" />
              ) : (
                <Volume2 size={16} className="text-[#3B82F6]" />
              )}
            </button>

            {/* Vidas */}
            <div className="flex items-center gap-1 bg-white border-2 border-[#1A1A1A] px-2 py-1.5 rounded-xl shadow-[2px_2px_0px_0px_#000]">
              {[1, 2, 3].map((num) => (
                <Heart
                  key={num}
                  size={15}
                  className={`transition-all duration-300 ${
                    num <= vidas
                      ? 'text-red-500 fill-red-500 scale-100'
                      : 'text-gray-300 fill-gray-200 scale-75'
                  }`}
                />
              ))}
            </div>

            {/* Botão Selecionar Operação/Fase */}
            <button
              type="button"
              onClick={() => {
                tocarClick()
                setModalFasesAberto(true)
              }}
              className="bg-[#FFDE03] border-2 border-[#1A1A1A] px-2.5 py-1.5 rounded-xl font-black uppercase text-xs text-[#1A1A1A] flex items-center gap-1 shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-300 active:translate-y-0.5 cursor-pointer"
            >
              <LayoutGrid size={14} />
              {faseIndex + 1}/{totalFases}
            </button>
          </div>
        </header>

        {/* CONTEÚDO PRINCIPAL */}
        <main
  className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-between bg-[#FEF3C7]"
  style={{
    backgroundImage:
      'linear-gradient(to right, rgba(26,26,26,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(26,26,26,0.08) 1px, transparent 1px)',
    backgroundSize: '20px 20px',
  }}
>
          {/* Título + Botão Dica */}
          <div className="w-full text-center mb-2">
            <div className="inline-flex items-center gap-2 bg-[#FFDE03] border-4 border-[#1A1A1A] px-4 py-1.5 rounded-2xl shadow-[4px_4px_0px_0px_#1A1A1A] mb-2">
              <Grid3X3 size={18} className="text-[#1A1A1A]" />
              <h1 className="font-black uppercase italic text-sm text-[#1A1A1A]">
                Cruzadinha Matemática
              </h1>
            </div>

            <div className="flex items-center justify-center gap-2">
              <span className="bg-white border-2 border-[#1A1A1A] px-2.5 py-1 rounded-xl text-[11px] font-black uppercase text-[#1A1A1A] shadow-[2px_2px_0px_0px_#1A1A1A]">
                {faseAtual.operacao} ({faseAtual.simbolo})
              </span>

              <button
                type="button"
                onClick={handleUsarDica}
                disabled={dicasRestantes <= 0 || vitoria || derrota}
                className="bg-amber-300 border-2 border-[#1A1A1A] px-2.5 py-1 rounded-xl text-[11px] font-black uppercase text-[#1A1A1A] flex items-center gap-1 shadow-[2px_2px_0px_0px_#1A1A1A] hover:bg-amber-400 active:translate-y-0.5 disabled:opacity-40 cursor-pointer"
              >
                <Lightbulb size={13} strokeWidth={3} />
                Dica ({dicasRestantes})
              </button>
            </div>
          </div>

          {/* TABULEIRO DA CRUZADINHA */}
          <div className="w-full max-w-[360px] bg-white border-4 border-[#1A1A1A] rounded-3xl p-3 shadow-[6px_6px_0px_0px_#1A1A1A] flex flex-col items-center overflow-x-auto">
            {(() => {
              const totalColunas = faseAtual.grade[0].length
              const tamanhoCelula =
                totalColunas >= 7
                  ? 'w-10 h-10 text-sm'
                  : 'w-12 h-12 text-lg'

              return (
                <div
                  className="grid gap-0"
                  style={{
                    gridTemplateColumns: `repeat(${totalColunas}, minmax(0, 1fr))`,
                  }}
                >
                  {faseAtual.grade.map((linha, r) =>
                    linha.map((celula, c) => {
                      const chave = `${r}-${c}`

                      if (!celula) {
                        return <div key={chave} className={tamanhoCelula} />
                      }

                      if (celula.tipo === 'op') {
                        return (
                          <div
                            key={chave}
                            className={`${tamanhoCelula} bg-[#F9F6F0] border border-[#1A1A1A] flex items-center justify-center font-black text-[#1A1A1A] select-none`}
                          >
                            {celula.valor}
                          </div>
                        )
                      }

                      if (celula.tipo === 'fixo') {
                        return (
                          <div
                            key={chave}
                            className={`${tamanhoCelula} bg-sky-100 border border-[#1A1A1A] flex items-center justify-center font-black text-[#1A1A1A] select-none`}
                          >
                            {celula.valor}
                          </div>
                        )
                      }

                      // Célula de input (quadradinho em branco da cruzadinha)
                      const selecionada = celulaSelecionada === chave
                      const status = statusCelulas[chave]
                      const valor = respostas[chave] || ''

                      let estiloInput = 'bg-white text-[#3B82F6] hover:bg-yellow-50'
                      if (selecionada) {
                        estiloInput =
                          'bg-[#FFDE03] text-[#1A1A1A] ring-2 ring-[#1A1A1A] z-10'
                      }
                      if (status === 'correto') {
                        estiloInput = 'bg-emerald-400 text-[#1A1A1A]'
                      } else if (status === 'erro') {
                        estiloInput = 'bg-red-400 text-white animate-pulse'
                      }

                      return (
                        <button
                          key={chave}
                          type="button"
                          onClick={() => {
                            tocarClick()
                            setCelulaSelecionada(chave)
                          }}
                          className={`${tamanhoCelula} border-2 border-[#1A1A1A] flex items-center justify-center font-black transition cursor-pointer ${estiloInput}`}
                        >
                          {valor}
                        </button>
                      )
                    })
                  )}
                </div>
              )
            })()}
          </div>

          {/* TECLADO NUMÉRICO */}
          <TecladoNumerico
            onDigitar={handleDigitar}
            onApagar={handleApagar}
            onVerificar={handleVerificar}
            desabilitado={vitoria || derrota}
          />

          {/* Rodapé informativo */}
          <div className="w-full max-w-[360px] mt-3 bg-purple-100 border-2 border-[#1A1A1A] rounded-2xl p-2 text-center flex items-center justify-center gap-1.5">
            <Sparkles size={15} className="text-purple-600 shrink-0" />
            <span className="text-xs font-black text-[#1A1A1A]">
              {faseAtual.titulo} • Nível {faseAtual.dificuldade}
            </span>
          </div>
        </main>

        {/* MODAL DE SELECIONAR FASE */}
        <ModalSelecionarFase
          aberto={modalFasesAberto}
          onFechar={() => {
            tocarClick()
            setModalFasesAberto(false)
          }}
          fases={FASES_CRUZADINHA}
          faseAtualIndex={faseIndex}
          fasesConcluidas={fasesConcluidas}
          onSelecionar={(idx) => {
            tocarClick()
            iniciarFase(idx)
          }}
        />

        {/* MODAL DE GAME OVER */}
        {derrota && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 w-full max-w-xs text-center shadow-[8px_8px_0px_0px_#EF4444]">
              <div className="w-16 h-16 bg-red-100 rounded-full border-4 border-[#1A1A1A] mx-auto flex items-center justify-center mb-3">
                <Heart size={32} className="text-red-500" />
              </div>

              <h2 className="text-2xl font-black uppercase italic text-[#1A1A1A] mb-1">
                Suas vidas acabaram!
              </h2>
              <p className="text-xs font-bold text-gray-600 mb-5">
                Não desanime! Tente resolver esta cruzadinha novamente.
              </p>

              <button
                type="button"
                onClick={() => {
                  tocarClick()
                  iniciarFase(faseIndex)
                }}
                className="w-full py-3 bg-[#FFDE03] border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-[#1A1A1A] flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_#1A1A1A] hover:bg-yellow-300 active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw size={20} strokeWidth={3} />
                Tentar Novamente
              </button>
            </div>
          </div>
        )}

        {/* MODAL DE FASE CONCLUÍDA */}
        {vitoria && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 w-full max-w-xs text-center shadow-[8px_8px_0px_0px_#FFDE03]">
              <div className="w-16 h-16 bg-[#F59E0B] rounded-full border-4 border-[#1A1A1A] mx-auto flex items-center justify-center mb-3">
                <Trophy size={32} className="text-white" />
              </div>

              <h2 className="text-2xl font-black uppercase italic text-[#1A1A1A] mb-1">
                Parabéns!
              </h2>
              <p className="text-xs font-bold text-gray-600 mb-5">
                Você completou a {faseAtual.titulo}!
              </p>

              <button
                type="button"
                onClick={() => {
                  tocarClick()
                  if (faseIndex < totalFases - 1) {
                    iniciarFase(faseIndex + 1)
                  } else {
                    iniciarFase(0)
                  }
                }}
                className="w-full py-3 bg-blue-500 border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-white text-base hover:bg-blue-600 shadow-[4px_4px_0px_0px_#1A1A1A] active:translate-y-0.5 cursor-pointer"
              >
                {faseIndex < totalFases - 1
                  ? 'Próxima Cruzadinha'
                  : 'Jogar Novamente'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}