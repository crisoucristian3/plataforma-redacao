'use client'
import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  CheckCircle,
  XCircle,
  Trophy,
  Eraser,
  RotateCcw,
  Calculator,
  Sparkles,Lightbulb,Heart,Lock,
} from 'lucide-react'
import useSound from 'use-sound'
import { FASES_SUDOKU } from './fasesSudoku'
import TabuleiroSudoku from './components/TabuleiroSudoku'

function criarGradeVazia(fase) {
  return Array.from({ length: fase.tamanho }, () =>
    Array.from({ length: fase.tamanho }, () => '')
  )
}

export default function SudokuMatematico() {
  const [faseAtual, setFaseAtual] = useState(1)
  const [gradeAluno, setGradeAluno] = useState(() => criarGradeVazia(FASES_SUDOKU[0]))
  const [celulaSelecionada, setCelulaSelecionada] = useState(null)
  const [errosVisiveis, setErrosVisiveis] = useState(new Set())
  const [dicasRestantes, setDicasRestantes] = useState(2)
  const [vidas, setVidas] = useState(3)
  const [maiorFaseDesbloqueada, setMaiorFaseDesbloqueada] = useState(1)
  const [mostrarFases, setMostrarFases] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [isMuted, setIsMuted] = useState(false)
  const [userId, setUserId] = useState(null)
  const [carregandoProgresso, setCarregandoProgresso] = useState(true)

  const totalFases = FASES_SUDOKU.length
  const faseObj = FASES_SUDOKU.find((f) => f.id === faseAtual) || FASES_SUDOKU[0]

  // Mesmos áudios já existentes em public/
  const [tocarClick] = useSound('/click.mp3', { volume: isMuted ? 0 : 0.5 })
  const [tocarAcerto] = useSound('/acerto.mp3', { volume: isMuted ? 0 : 0.7 })
  const [tocarErro] = useSound('/erro.mp3', { volume: isMuted ? 0 : 0.6 })
  const [tocarVitoria] = useSound('/tesouro.mp3', { volume: isMuted ? 0 : 0.8 })

  const toggleMute = () => {
    tocarClick()
    setIsMuted((prev) => !prev)
  }

  // Carrega progresso do Supabase (com proteção para não travar se faltar .env.local)
  useEffect(() => {
    const carregar = async () => {
      try {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        if (!window.supabase || !url || !key) {
          setCarregandoProgresso(false)
          return
        }

        const supabase = window.supabase.createClient(url, key)
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user) {
          setUserId(user.id)
          const { data: p } = await supabase
            .from('perfis')
            .select('fase_sudoku')
            .eq('id', user.id)
            .single()

          if (p && p.fase_sudoku) {
            setFaseAtual(p.fase_sudoku)
            setMaiorFaseDesbloqueada(p.fase_sudoku)
            const faseSalva = FASES_SUDOKU.find((f) => f.id === p.fase_sudoku)
            if (faseSalva) setGradeAluno(criarGradeVazia(faseSalva))
          }
        }
      } catch (erro) {
        console.error('Erro ao carregar progresso do Sudoku:', erro)
      } finally {
        setCarregandoProgresso(false)
      }
    }

    if (window.supabase) {
      carregar()
    } else {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
      script.async = true
      document.body.appendChild(script)
      script.onload = carregar
      script.onerror = () => setCarregandoProgresso(false)
    }
  }, [])

  // Preenche o número clicado no teclado virtual
  const inserirNumero = (num) => {
    if (!celulaSelecionada) return
    tocarClick()
    const { r, c } = celulaSelecionada

    setGradeAluno((prev) => {
      const copia = prev.map((linha) => [...linha])
      copia[r][c] = String(num)
      return copia
    })

    // Limpa marcação de erro da célula assim que o aluno altera
    setErrosVisiveis((prev) => {
      const novo = new Set(prev)
      novo.delete(`${r}-${c}`)
      return novo
    })
  }

  const apagarCelula = () => {
    if (!celulaSelecionada) return
    tocarClick()
    inserirNumero('')
  }

  const limparTabuleiro = () => {
    const selecionarFase = (idFase) => {
    if (idFase > maiorFaseDesbloqueada) return
    tocarClick()
    const faseEscolhida = FASES_SUDOKU.find((f) => f.id === idFase)
    if (!faseEscolhida) return

    setFaseAtual(idFase)
    setGradeAluno(criarGradeVazia(faseEscolhida))
    setCelulaSelecionada(null)
    setErrosVisiveis(new Set())
    setVidas(3)
    setDicasRestantes(2)
    setMostrarFases(false)
  }
    tocarClick()
    setGradeAluno(criarGradeVazia(faseObj))
    setErrosVisiveis(new Set())
    setCelulaSelecionada(null)
  }
  const selecionarFase = (idFase) => {
    if (idFase > maiorFaseDesbloqueada) return
    tocarClick()
    const faseEscolhida = FASES_SUDOKU.find((f) => f.id === idFase)
    if (!faseEscolhida) return

    setFaseAtual(idFase)
    setGradeAluno(criarGradeVazia(faseEscolhida))
    setCelulaSelecionada(null)
    setErrosVisiveis(new Set())
    setVidas(3)
    setDicasRestantes(2)
    setMostrarFases(false)
  }
const usarDica = () => {
    if (dicasRestantes <= 0) return

    let alvo = null

    if (celulaSelecionada) {
      const { r, c } = celulaSelecionada
      const valorAtual = gradeAluno[r][c]
      if (faseObj.inicial[r][c] === null && Number(valorAtual) !== faseObj.solucao[r][c]) {
        alvo = { r, c }
      }
    }

    if (!alvo) {
      for (let r = 0; r < faseObj.tamanho; r++) {
        for (let c = 0; c < faseObj.tamanho; c++) {
          if (faseObj.inicial[r][c] === null && Number(gradeAluno[r][c]) !== faseObj.solucao[r][c]) {
            alvo = { r, c }
            break
          }
        }
        if (alvo) break
      }
    }

    if (!alvo) return

    tocarClick()
    const respostaCerta = String(faseObj.solucao[alvo.r][alvo.c])

    setGradeAluno((prev) => {
      const copia = prev.map((linha) => [...linha])
      copia[alvo.r][alvo.c] = respostaCerta
      return copia
    })

    setErrosVisiveis((prev) => {
      const novo = new Set(prev)
      novo.delete(`${alvo.r}-${alvo.c}`)
      return novo
    })

    setCelulaSelecionada(alvo)
    setDicasRestantes((prev) => prev - 1)
  }
  const verificarSolucao = () => {
    const novosErros = new Set()
    let faltamCelulas = false

    for (let r = 0; r < faseObj.tamanho; r++) {
      for (let c = 0; c < faseObj.tamanho; c++) {
        // Ignora células fixas
        if (faseObj.inicial[r][c] !== null) continue

        const val = gradeAluno[r][c]
        if (!val) {
          faltamCelulas = true
        } else if (Number(val) !== faseObj.solucao[r][c]) {
          novosErros.add(`${r}-${c}`)
        }
      }
    }

    if (faltamCelulas) {
      tocarErro()
      setFeedback({
        tipo: 'incompleto',
        mensagem: 'Ainda existem espaços vazios! Preencha todo o quadro antes de conferir.',
      })
      return
    }

    if (novosErros.size > 0) {
      tocarErro()
      setErrosVisiveis(novosErros)
      const novasVidas = vidas - 1
      setVidas(novasVidas)

      if (novasVidas <= 0) {
        setFeedback({
          tipo: 'gameover',
          mensagem: 'Suas vidas acabaram! Não desanime, tente esta fase novamente.',
        })
      } else {
        setFeedback({
          tipo: 'erro',
          mensagem: `Encontramos ${novosErros.size} número(s) fora do lugar (em vermelho). Você perdeu 1 vida!`,
        })
      }
      return
    }

    // Tudo certo!
    if (faseAtual < totalFases) {
      tocarAcerto()
      setFeedback({ tipo: 'acerto' })
    } else {
      tocarVitoria()
      setFeedback({ tipo: 'zerou' })
    }
  }

  const fecharFeedback = async () => {
    tocarClick()
    const tipoAtual = feedback.tipo
    setFeedback(null)

    if (tipoAtual === 'erro' || tipoAtual === 'incompleto') return
    if (tipoAtual === 'gameover') {
      setGradeAluno(criarGradeVazia(faseObj))
      setCelulaSelecionada(null)
      setErrosVisiveis(new Set())
      setVidas(3)
      setDicasRestantes(2)
      return
    }
    const novaFase = faseAtual + 1
    setMaiorFaseDesbloqueada((prev) => Math.max(prev, novaFase))
    if (tipoAtual === 'acerto') {
      const proximaFaseObj = FASES_SUDOKU.find((f) => f.id === novaFase)
      setFaseAtual(novaFase)
      setGradeAluno(criarGradeVazia(proximaFaseObj))
      setCelulaSelecionada(null)
      setErrosVisiveis(new Set())
      setDicasRestantes(2)
      setVidas(3)
    } else if (tipoAtual === 'zerou') {
      setFaseAtual(totalFases + 1)
    }

    // Atualiza progresso e soma pontos no Ranking Geral (apenas se fase for inédita)
    if (userId && window.supabase) {
      const supabase = window.supabase.createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      )
      const { data: pData } = await supabase
        .from('perfis')
        .select('fase_sudoku, pontuacao')
        .eq('id', userId)
        .single()

      const faseSalvaNoBanco = pData?.fase_sudoku || 1

      if (faseSalvaNoBanco < novaFase) {
        const novosPontos = (pData?.pontuacao || 0) + faseObj.pontos
        await supabase
          .from('perfis')
          .update({ fase_sudoku: novaFase, pontuacao: novosPontos })
          .eq('id', userId)
      }
    }
  }

  const numerosTeclado = Array.from({ length: faseObj.tamanho }, (_, i) => i + 1)

  return (
    <div className="fixed inset-0 bg-[#111] flex items-center justify-center p-0 md:p-6 z-50">
      <img
        src="/fundo-ceu.png"
        className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none z-0"
        alt="Fundo Céu"
      />

      {/* Celular virtual no centro da tela */}
      <div className="relative z-10 w-full h-full md:w-[420px] md:h-[90vh] md:max-h-[850px] md:rounded-[40px] md:border-[12px] border-[#1A1A1A] overflow-hidden bg-[#F9F6F0] shadow-[0_0_60px_rgba(0,0,0,0.6)] flex flex-col">
        {carregandoProgresso ? (
          <div className="absolute inset-0 bg-[#1E1B4B] flex flex-col items-center justify-center p-4 z-50">
            <div className="w-12 h-12 border-4 border-[#FFDE03] border-t-transparent rounded-full animate-spin"></div>
            <p className="font-bold text-white mt-4 italic animate-pulse">
              Preparando os números...
            </p>
          </div>
        ) : faseAtual > totalFases ? (
          /* TELA DE VITÓRIA FINAL */
          <div className="flex-1 flex flex-col bg-[#7DD3FC]">
            <header className="flex-none w-full p-4 flex items-center justify-between bg-[#1A1A1A] border-b-4 border-black">
              <button
                onClick={() => (window.location.href = '/painel-fundamental')}
                className="p-2 bg-white border-2 border-[#1A1A1A] rounded-xl font-black uppercase text-xs flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:bg-gray-100"
              >
                <ArrowLeft size={16} /> Sair
              </button>
            </header>
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="w-full max-w-sm bg-white border-4 border-[#1A1A1A] rounded-[30px] shadow-[8px_8px_0px_0px_#FFDE03] p-6 text-center">
                <div className="w-20 h-20 bg-[#F59E0B] rounded-full border-4 border-[#1A1A1A] mx-auto flex items-center justify-center mb-4">
                  <Trophy size={40} className="text-white" />
                </div>
                <h1 className="text-2xl font-black uppercase italic mb-2 text-[#1A1A1A]">
                  Mestre da Lógica!
                </h1>
                <p className="font-bold text-gray-600 mb-6 text-sm">
                  Você completou todos os desafios do Sudoku Matemático!
                </p>
                <button
                  onClick={() => (window.location.href = '/painel-fundamental')}
                  className="w-full py-3 bg-blue-500 border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-white text-lg hover:bg-blue-600 hover:-translate-y-1 transition-all shadow-[4px_4px_0px_0px_#1A1A1A]"
                >
                  Voltar ao Painel
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* CABEÇALHO */}
            <header className="flex-none w-full p-3 flex items-center justify-between bg-[#1A1A1A] border-b-4 border-black">
              <button
                onClick={() => (window.location.href = '/painel-fundamental')}
                className="p-2 bg-white border-2 border-[#1A1A1A] rounded-xl font-black uppercase text-xs flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:bg-gray-100"
              >
                <ArrowLeft size={16} /> Sair
              </button>
              <div className="flex items-center gap-1 bg-white/10 px-2.5 py-1.5 rounded-xl border-2 border-white/20">
                {[1, 2, 3].map((i) => (
                  <Heart
                    key={i}
                    size={16}
                    className={
                      i <= vidas
                        ? 'text-red-500 fill-red-500 transition-transform scale-100'
                        : 'text-gray-500 fill-gray-700 scale-90 opacity-50'
                    }
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="p-2 bg-white border-2 border-[#1A1A1A] rounded-xl shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:bg-gray-100"
                >
                  {isMuted ? (
                    <VolumeX size={18} className="text-red-500" />
                  ) : (
                    <Volume2 size={18} className="text-[#3B82F6]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    tocarClick()
                    setMostrarFases(true)
                  }}
                  title="Escolher fase"
                  className="bg-[#FFDE03] border-2 border-[#1A1A1A] px-3 py-1.5 rounded-xl shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:bg-yellow-400 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <span className="font-black uppercase text-xs text-[#1A1A1A]">
                    Fase {faseAtual} / {totalFases} ▾
                  </span>
                </button>
                </div>
            </header>

            {/* CORPO DO JOGO */}
            <main className="flex-1 overflow-y-auto p-4 flex flex-col justify-between gap-3">
              {/* Banner do Título */}
              <div className="bg-[#1E1B4B] border-4 border-[#1A1A1A] rounded-2xl p-3 text-center shadow-[4px_4px_0px_0px_#FFDE03]">
                <div className="flex items-center justify-center gap-2">
                  <Calculator size={18} className="text-[#FFDE03]" />
                  <h1 className="text-base font-black uppercase tracking-wide text-white">
                    Sudoku <span className="text-[#FFDE03]">Matemático</span>
                  </h1>
                </div>
                <p className="text-[11px] font-bold text-indigo-200 mt-1 leading-tight">
                  {faseObj.subtitulo}
                </p>
              </div>

              {/* Tabuleiro */}
              <div className="w-full max-w-[360px] mx-auto">
                <TabuleiroSudoku
                  fase={faseObj}
                  gradeAluno={gradeAluno}
                  celulaSelecionada={celulaSelecionada}
                  onSelecionarCelula={(pos) => {
                    tocarClick()
                    setCelulaSelecionada(pos)
                  }}
                  errosVisiveis={errosVisiveis}
                />
              </div>

             {/* Teclado Numérico + Ações */}
              <div className="space-y-2.5 pb-2">
                <div
                  className="grid gap-1.5"
                  style={{
                    gridTemplateColumns: `repeat(${
                      faseObj.tamanho === 9 ? 5 : faseObj.tamanho + 1
                    }, minmax(0, 1fr))`,
                  }}
                >
                  {numerosTeclado.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => inserirNumero(num)}
                      className="py-2.5 bg-white border-[3px] border-[#1A1A1A] rounded-xl font-black text-lg text-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-[#93C5FD] transition-all cursor-pointer"
                    >
                      {num}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={apagarCelula}
                    title="Apagar célula"
                    className="py-2.5 bg-red-100 border-[3px] border-[#1A1A1A] rounded-xl font-black text-red-600 flex items-center justify-center shadow-[3px_3px_0px_0px_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-red-200 transition-all cursor-pointer"
                  >
                    <Eraser size={20} />
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={limparTabuleiro}
                    title="Limpar tabuleiro"
                    className="px-3 py-3 bg-gray-200 border-4 border-[#1A1A1A] rounded-2xl font-black text-xs uppercase text-[#1A1A1A] flex items-center justify-center shadow-[4px_4px_0px_0px_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-gray-300 transition-all cursor-pointer"
                  >
                    <RotateCcw size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={usarDica}
                    disabled={dicasRestantes <= 0}
                    title="Revelar um número"
                    className={`px-3 py-3 border-4 border-[#1A1A1A] rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-1 shadow-[4px_4px_0px_0px_#1A1A1A] transition-all ${
                      dicasRestantes > 0
                        ? 'bg-[#FFDE03] text-[#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-yellow-400 cursor-pointer'
                        : 'bg-gray-300 text-gray-500 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <Lightbulb size={18} /> {dicasRestantes}
                  </button>

                  <button
                    type="button"
                    onClick={verificarSolucao}
                    className="flex-1 py-3 bg-emerald-500 border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-white text-sm flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-emerald-600 transition-all cursor-pointer"
                  >
                    <Sparkles size={18} /> Conferir
                  </button>
                </div>
               </div> 
            </main>
          </>
        )}
        {/* MODAL DE SELEÇÃO DE FASES */}
        {mostrarFases && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 w-full max-w-sm text-center shadow-[8px_8px_0px_0px_#FFDE03]">
              <h2 className="text-xl font-black uppercase italic mb-1 text-[#1A1A1A]">
                Escolher Fase
              </h2>
              <p className="font-bold text-gray-500 text-xs mb-4">
                Rejogue fases concluídas ou continue de onde parou
              </p>

              <div className="grid grid-cols-4 gap-2.5 mb-5">
                {FASES_SUDOKU.map((f) => {
                  const bloqueada = f.id > maiorFaseDesbloqueada
                  const atual = f.id === faseAtual
                  const concluida = f.id < maiorFaseDesbloqueada

                  return (
                    <button
                      key={f.id}
                      type="button"
                      disabled={bloqueada}
                      onClick={() => selecionarFase(f.id)}
                      className={`aspect-square rounded-2xl border-[3px] border-[#1A1A1A] font-black text-lg flex flex-col items-center justify-center transition-all ${
                        bloqueada
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-70'
                          : atual
                          ? 'bg-[#FFDE03] text-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] scale-105 cursor-pointer'
                          : concluida
                          ? 'bg-emerald-400 text-white shadow-[3px_3px_0px_0px_#1A1A1A] hover:bg-emerald-500 cursor-pointer'
                          : 'bg-white text-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] hover:bg-blue-100 cursor-pointer'
                      }`}
                    >
                      {bloqueada ? <Lock size={18} /> : f.id}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  tocarClick()
                  setMostrarFases(false)
                }}
                className="w-full py-2.5 bg-gray-200 border-4 border-[#1A1A1A] rounded-xl font-black uppercase text-sm text-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] hover:bg-gray-300 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
        {/* MODAL DE FEEDBACK */}
        {feedback && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div
              className={`bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 w-full max-w-sm text-center ${
                feedback.tipo === 'acerto'
                  ? 'shadow-[8px_8px_0px_0px_#34D399]'
                  : feedback.tipo === 'zerou'
                  ? 'shadow-[8px_8px_0px_0px_#F59E0B]'
                  : 'shadow-[8px_8px_0px_0px_#EF4444]'
              }`}
            >
              <div
                className={`w-20 h-20 rounded-full border-4 border-[#1A1A1A] mx-auto flex items-center justify-center mb-4 ${
                  feedback.tipo === 'acerto'
                    ? 'bg-emerald-400'
                    : feedback.tipo === 'zerou'
                    ? 'bg-[#F59E0B]'
                    : 'bg-red-500'
                }`}
              >
                {feedback.tipo === 'acerto' ? (
                  <CheckCircle size={40} className="text-white" />
                ) : feedback.tipo === 'zerou' ? (
                  <Trophy size={40} className="text-white" />
                ) : (
                  <XCircle size={40} className="text-white" />
                )}
              </div>

              <h2 className="text-2xl font-black uppercase italic mb-2 text-[#1A1A1A]">
                {feedback.tipo === 'acerto'
                  ? 'EXCELENTE!'
                  : feedback.tipo === 'zerou'
                  ? 'INCRÍVEL!'
                  : 'QUASE LÁ!'}
              </h2>

              <p className="font-bold text-gray-600 mb-6 text-sm">
                {feedback.tipo === 'acerto'
                  ? `Raciocínio afiado! Você ganhou +${faseObj.pontos} pontos no ranking.`
                  : feedback.tipo === 'zerou'
                  ? 'Você zerou o Sudoku Matemático!'
                  : feedback.mensagem}
              </p>

              <button
                onClick={fecharFeedback}
                className={`w-full p-3 border-4 border-[#1A1A1A] rounded-xl font-black text-lg hover:-translate-y-1 transition-all shadow-[4px_4px_0px_0px_#1A1A1A] text-white ${
                  feedback.tipo === 'acerto' || feedback.tipo === 'zerou'
                    ? 'bg-emerald-500 hover:bg-emerald-600'
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                {feedback.tipo === 'acerto'
                  ? 'Próxima Fase'
                  : feedback.tipo === 'zerou'
                  ? 'Finalizar'
                  : 'Tentar Novamente'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}