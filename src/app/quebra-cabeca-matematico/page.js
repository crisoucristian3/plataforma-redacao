'use client'
import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Trophy,
  X,
  Puzzle,
  Sparkles,
  CheckCircle,
  XCircle,
  LayoutGrid,
  Heart,
  RotateCcw,
} from 'lucide-react'
import useSound from 'use-sound'
import { FASES_QUEBRA_CABECA } from './fasesQuebraCabeca'
import PecaQuebraCabeca from './PecaQuebraCabeca'
import TecladoNumerico from './TecladoNumerico'
import ModalSelecionarFase from './ModalSelecionarFase'
export default function QuebraCabecaMatematico() {
  const [faseAtual, setFaseAtual] = useState(1)
  const [faseMaxima, setFaseMaxima] = useState(1)
  const [modalFasesAberto, setModalFasesAberto] = useState(false)
  const [pecasReveladas, setPecasReveladas] = useState([])
  const [pecaSelecionada, setPecaSelecionada] = useState(null)
  const [respostaInput, setRespostaInput] = useState('')
  const [erroAnimacao, setErroAnimacao] = useState(false)
  const [faseConcluida, setFaseConcluida] = useState(false)
  const [unindoPecas, setUnindoPecas] = useState(false)
  const [vidas, setVidas] = useState(3)
  const [gameOver, setGameOver] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [userId, setUserId] = useState(null)
  const [carregando, setCarregando] = useState(true)

  // Efeitos sonoros já existentes na pasta public/
  const [tocarClick] = useSound('/click.mp3', { volume: isMuted ? 0 : 0.5 })
  const [tocarAcerto] = useSound('/acerto.mp3', { volume: isMuted ? 0 : 0.7 })
  const [tocarErro] = useSound('/erro.mp3', { volume: isMuted ? 0 : 0.6 })
  const [tocarVitoria] = useSound('/tesouro.mp3', { volume: isMuted ? 0 : 0.8 })

  const dadosFase =
    FASES_QUEBRA_CABECA.find((f) => f.id === faseAtual) || FASES_QUEBRA_CABECA[0]
  const totalFases = FASES_QUEBRA_CABECA.length

  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
    script.async = true
    document.body.appendChild(script)
    script.onload = carregarProgresso
  }, [])

  async function carregarProgresso() {
    try {
      const supabase = window.supabase.createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      )
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        setUserId(user.id)
        const { data: p } = await supabase
          .from('perfis')
          .select('fase_quebra_cabeca')
          .eq('id', user.id)
          .single()

        if (p?.fase_quebra_cabeca) {
          setFaseMaxima(p.fase_quebra_cabeca)
          const faseLimitada = Math.min(p.fase_quebra_cabeca, totalFases)
          setFaseAtual(faseLimitada)
        }
      }
    } catch (err) {
      console.error('Erro ao carregar progresso:', err)
    } finally {
      setCarregando(false)
    }
  }

  async function salvarProgressoNoBanco(proximaFase) {
    if (!userId || !window.supabase) return

    const supabase = window.supabase.createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )

    const { data: pData } = await supabase
      .from('perfis')
      .select('fase_quebra_cabeca, pontuacao')
      .eq('id', userId)
      .single()

    const faseSalva = pData?.fase_quebra_cabeca || 1

    // Só pontua se a fase for inédita
    if (faseSalva < proximaFase) {
      await supabase
        .from('perfis')
        .update({
          fase_quebra_cabeca: proximaFase,
          pontuacao: (pData?.pontuacao || 0) + 15,
        })
        .eq('id', userId)
    }
  }

  const abrirPeca = (peca) => {
    tocarClick()
    setPecaSelecionada(peca)
    setRespostaInput('')
    setErroAnimacao(false)
  }
const digitarNumero = (digito) => {
    tocarClick()
    setRespostaInput((prev) => (prev.length < 4 ? prev + digito : prev))
  }

  const apagarUltimoDigito = () => {
    tocarClick()
    setRespostaInput((prev) => prev.slice(0, -1))
  }

  const limparResposta = () => {
    tocarClick()
    setRespostaInput('')
  }
  const verificarResposta = (e) => {
    e.preventDefault()
    if (!pecaSelecionada || respostaInput.trim() === '') return

    const valorDigitado = Number(respostaInput)

    if (valorDigitado === pecaSelecionada.resposta) {
      tocarAcerto()
      const novasReveladas = [...pecasReveladas, pecaSelecionada.id]
      setPecasReveladas(novasReveladas)
      setPecaSelecionada(null)
      setRespostaInput('')

      // Verifica se completou todas as peças da fase
      if (novasReveladas.length === dadosFase.pecas.length) {
        // 1. Espera a última peça aparecer e inicia a união
        setTimeout(() => {
          setUnindoPecas(true)
          tocarVitoria()
        }, 400)

        // 2. Deixa o aluno admirar a imagem inteira antes de abrir o modal
        setTimeout(() => {
          setFaseConcluida(true)
          setFaseMaxima((prev) => Math.max(prev, faseAtual + 1))
          salvarProgressoNoBanco(faseAtual + 1)
        }, 2200)
      }
    } else {
      tocarErro()
      setErroAnimacao(true)
      setRespostaInput('')

      const novasVidas = vidas - 1
      setVidas(novasVidas)

      if (novasVidas <= 0) {
        setTimeout(() => {
          setPecaSelecionada(null)
          setErroAnimacao(false)
          setGameOver(true)
        }, 500)
      } else {
        setTimeout(() => setErroAnimacao(false), 600)
      }
    }
  }
const irParaProximaFase = () => {setVidas(3)
    setGameOver(false)
    tocarClick()
    setFaseConcluida(false)
    setUnindoPecas(false)
    setPecasReveladas([])
    if (faseAtual < totalFases) {
      setFaseAtual((prev) => prev + 1)
    } else {
      setFaseAtual(1)
    }
  }
  const selecionarFase = (idFase) => {
    const reiniciarFase = () => {
    tocarClick()
    setVidas(3)
    setGameOver(false)
    setPecasReveladas([])
    setUnindoPecas(false)
    setFaseConcluida(false)
    setPecaSelecionada(null)
  }
    tocarClick()
    setFaseAtual(idFase)
    setPecasReveladas([])
    setUnindoPecas(false)
    setFaseConcluida(false)
    setModalFasesAberto(false)
  }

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
        {carregando ? (
          <div className="absolute inset-0 bg-[#3B82F6] flex flex-col items-center justify-center p-4 z-50">
            <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
            <p className="font-bold text-white mt-4 italic animate-pulse">
              Montando quebra-cabeça...
            </p>
          </div>
        ) : (
          <>
            {/* HEADER */}
            <header className="flex-none w-full p-4 flex items-center justify-between z-30 bg-[#1A1A1A] border-b-4 border-black">
              <button
                onClick={() => (window.location.href = '/painel-fundamental')}
                className="p-2 bg-white border-2 border-[#1A1A1A] rounded-xl font-black uppercase text-xs flex items-center gap-1 shadow-[2px_2px_0px_0px_#000] hover:bg-gray-100"
              >
                <ArrowLeft size={16} /> Sair
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    tocarClick()
                    setIsMuted(!isMuted)
                  }}
                  className="p-2 bg-white border-2 border-[#1A1A1A] rounded-xl shadow-[2px_2px_0px_0px_#000]"
                >
                  {isMuted ? (
                    <VolumeX size={18} className="text-red-500" />
                  ) : (
                    <Volume2 size={18} className="text-[#3B82F6]" />
                  )}
                </button>
                {/* Corações (separados do botão de fases) */}
                <div className="flex items-center gap-1 bg-white border-2 border-[#1A1A1A] px-2.5 py-1.5 rounded-xl shadow-[2px_2px_0px_0px_#000]">
                  {[1, 2, 3].map((num) => (
                    <Heart
                      key={num}
                      size={16}
                      className={`transition-all duration-300 ${
                        num <= vidas
                          ? 'text-red-500 fill-red-500 scale-100'
                          : 'text-gray-300 fill-gray-200 scale-75'
                      }`}
                    />
                  ))}
                </div>

                {/* Botão de Selecionar Fase */}
                <button
                  type="button"
                  onClick={() => {
                    tocarClick()
                    setModalFasesAberto(true)
                  }}
                  className="bg-[#FFDE03] border-2 border-[#1A1A1A] px-3 py-1.5 rounded-xl font-black uppercase text-xs text-[#1A1A1A] flex items-center gap-1.5 shadow-[2px_2px_0px_0px_#000] hover:bg-yellow-300 active:translate-y-0.5 cursor-pointer"
                >
                  <LayoutGrid size={14} />
                  Fase {faseAtual} / {totalFases}
                </button>
              </div>
            </header>

            {/* CONTEÚDO PRINCIPAL */}
            <main className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-between bg-gradient-to-b from-sky-100 via-indigo-50 to-purple-100">
              {/* Título e Barra de Progresso */}
              <div className="w-full text-center mb-3">
                <div className="inline-flex items-center gap-2 bg-[#FFDE03] border-4 border-[#1A1A1A] px-4 py-1.5 rounded-2xl shadow-[4px_4px_0px_0px_#1A1A1A] mb-2">
                  <Puzzle size={20} className="text-[#1A1A1A]" />
                  <h1 className="font-black uppercase italic text-base text-[#1A1A1A]">
                    Quebra-Cabeça Matemático
                  </h1>
                </div>
                <p className="text-xs font-bold text-gray-600 flex items-center justify-center gap-1.5">
  <span>Toque em uma conta e acerte para virar a peça!</span>
  <span
    translate="no"
    className="bg-white border-2 border-[#1A1A1A] px-2 py-0.5 rounded-lg font-black text-[#1A1A1A]"
  >
    {pecasReveladas.length}/{dadosFase.pecas.length}
  </span>
</p>
              </div>

              {/* TABULEIRO DO QUEBRA-CABEÇA */}
              <div
                className={`w-full max-w-[360px] bg-white border-4 border-[#1A1A1A] rounded-3xl overflow-hidden transition-all duration-700 ${
                  unindoPecas
                    ? 'p-0 scale-[1.03] shadow-[0_0_30px_rgba(255,222,3,0.9)] border-[#FFDE03]'
                    : 'p-2.5 shadow-[6px_6px_0px_0px_#1A1A1A]'
                }`}
              >
                <div
                  className="grid gap-0 rounded-2xl overflow-hidden border-2 border-[#1A1A1A]"
                  style={{
                    gridTemplateColumns: `repeat(${dadosFase.colunas}, minmax(0, 1fr))`,
                  }}
                >
                  {dadosFase.pecas.map((peca, index) => (
                    <PecaQuebraCabeca
                      key={peca.id}
                      peca={peca}
                      index={index}
                      colunas={dadosFase.colunas}
                      linhas={dadosFase.linhas}
                      imagem={dadosFase.imagem}
                      posicaoImagem={dadosFase.posicaoImagem}
                      revelada={pecasReveladas.includes(peca.id)}
                      unindo={unindoPecas}
                      onClick={abrirPeca}
                    />
                  ))}
                </div>
              </div>
              {/* Dica inferior */}
              <div className="w-full mt-3 bg-purple-100 border-2 border-[#1A1A1A] rounded-2xl p-2.5 text-center flex items-center justify-center gap-2">
                <Sparkles size={16} className="text-purple-600 shrink-0" />
                <span className="text-xs font-black text-[#1A1A1A]">
                  {dadosFase.titulo} • Nível {dadosFase.dificuldade}
                </span>
              </div>
            </main>
          </>
        )}

        {/* MODAL PARA RESPONDER A OPERAÇÃO */}
        {pecaSelecionada && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <form
              onSubmit={verificarResposta}
              className={`bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 w-full max-w-xs shadow-[8px_8px_0px_0px_#3B82F6] text-center relative transition-transform ${
                erroAnimacao ? 'animate-bounce border-red-500' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  tocarClick()
                  setPecaSelecionada(null)
                }}
                className="absolute top-3 right-3 bg-gray-100 p-1.5 rounded-full border-2 border-[#1A1A1A] hover:bg-red-400 hover:text-white"
              >
                <X size={16} strokeWidth={3} />
              </button>

              <p className="text-xs font-black uppercase text-gray-500 mb-2">
                Resolva para virar a peça
              </p>

              <div className="bg-[#F9F6F0] border-4 border-dashed border-[#1A1A1A] rounded-2xl py-4 px-2 mb-4">
                <span className="text-3xl font-black text-[#1A1A1A]">
                  {pecaSelecionada.operacao} = ?
                </span>
              </div>

              {/* Visor do número digitado */}
              <div className="w-full h-14 flex items-center justify-center text-3xl font-black bg-white border-4 border-[#1A1A1A] rounded-xl mb-3 shadow-inner">
                {respostaInput ? (
                  <span className="text-[#1A1A1A]">{respostaInput}</span>
                ) : (
                  <span className="text-gray-300 text-lg">?</span>
                )}
              </div>

              {erroAnimacao && (
                <p className="text-xs font-black text-red-500 mb-3 flex items-center justify-center gap-1">
                  <XCircle size={14} /> Ops! Tente calcular novamente.
                </p>
              )}

              {/* Teclado Numérico Virtual */}
              <TecladoNumerico
                onDigito={digitarNumero}
                onApagar={apagarUltimoDigito}
                onLimpar={limparResposta}
              />

              {erroAnimacao && (
                <p className="text-xs font-black text-red-500 mb-3 flex items-center justify-center gap-1">
                  <XCircle size={14} /> Ops! Tente calcular novamente.
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-emerald-500 border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-white text-lg hover:bg-emerald-600 shadow-[4px_4px_0px_0px_#1A1A1A] flex items-center justify-center gap-2"
              >
                <CheckCircle size={20} /> Confirmar
              </button>
            </form>
          </div>
        )}
{/* MODAL DE SELECIONAR FASE */}
        {modalFasesAberto && (
          <ModalSelecionarFase
            fases={FASES_QUEBRA_CABECA}
            faseAtual={faseAtual}
            faseMaxima={faseMaxima}
            onSelecionar={selecionarFase}
            onFechar={() => {
              tocarClick()
              setModalFasesAberto(false)
            }}
          />
        )}
        {/* MODAL DE GAME OVER (SEM VIDAS) */}
        {gameOver && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 w-full max-w-xs text-center shadow-[8px_8px_0px_0px_#EF4444]">
              <div className="w-16 h-16 bg-red-100 rounded-full border-4 border-[#1A1A1A] mx-auto flex items-center justify-center mb-3">
                <Heart size={32} className="text-red-500" />
              </div>

              <h2 className="text-2xl font-black uppercase italic text-[#1A1A1A] mb-1">
                Suas vidas acabaram!
              </h2>
              <p className="text-xs font-bold text-gray-600 mb-5">
                Não desanime! Tente montar esta fase novamente.
              </p>

              <button
                type="button"
                onClick={reiniciarFase}
                className="w-full py-3 bg-[#FFDE03] border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-[#1A1A1A] flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_#1A1A1A] hover:bg-yellow-300 active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw size={20} strokeWidth={3} />
                Tentar Novamente
              </button>
            </div>
          </div>
        )}
        {/* MODAL DE FASE CONCLUÍDA */}
        {faseConcluida && (
        
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 w-full max-w-xs text-center shadow-[8px_8px_0px_0px_#FFDE03]">
              <div className="w-16 h-16 bg-[#F59E0B] rounded-full border-4 border-[#1A1A1A] mx-auto flex items-center justify-center mb-3">
                <Trophy size={32} className="text-white" />
              </div>

              <h2 className="text-2xl font-black uppercase italic text-[#1A1A1A] mb-1">
                Parabéns!
              </h2>
              <p className="text-xs font-bold text-gray-600 mb-4">
                Você montou o quebra-cabeça e ganhou +15 pontos!
              </p>

              <div className="w-full aspect-[3/4] max-h-48 mx-auto rounded-2xl border-4 border-[#1A1A1A] overflow-hidden mb-4">
                <img
                  src={dadosFase.imagem}
                  alt={dadosFase.titulo}
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                onClick={irParaProximaFase}
                className="w-full py-3 bg-blue-500 border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-white text-base hover:bg-blue-600 shadow-[4px_4px_0px_0px_#1A1A1A]"
              >
                {faseAtual < totalFases ? 'Próximo Quebra-Cabeça' : 'Jogar Novamente'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
