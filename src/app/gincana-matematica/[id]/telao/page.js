'use client'

import { useState, useEffect, useCallback,useRef } from 'react'
import { useParams } from 'next/navigation'
import {
  Trophy,
  Clock,
  Maximize2,
  Minimize2,
  Sparkles,
  CheckCircle2,
  XCircle,
  Zap,
  Volume2, VolumeX,
} from 'lucide-react'
import { sonsGincana } from '../../data/sonsGincana'
import { supabase } from '../../data/supabaseGincana'
import {
  obterEstiloCor,
  NIVEIS_DIFICULDADE,
  MODALIDADES_GINCANA,
  CATEGORIAS_GINCANA,
} from '../../data/constantesGincana'
import VisualizadorQuestao from '../../components/VisualizadorQuestao'
import PodioFinal from '../../components/PodioFinal'

export default function TelaoGincanaPage() {
  const { id } = useParams()

  const [gincana, setGincana] = useState(null)
  const [equipes, setEquipes] = useState([])
  const [questaoAtual, setQuestaoAtual] = useState(null)
  const [respostas, setRespostas] = useState([])
  const [tempoLocal, setTempoLocal] = useState(30)
  const [telaCheia, setTelaCheia] = useState(false)
  const [somMutado, setSomMutado] = useState(false)
  const rodadaAnteriorRef = useRef(null)
const pontosAnterioresRef = useRef(null)
const segundoAnteriorRef = useRef(null)

// Som ao mudar de rodada
useEffect(() => {
  if (!gincana?.rodada_atual) return
  if (rodadaAnteriorRef.current !== null && rodadaAnteriorRef.current !== gincana.rodada_atual) {
    sonsGincana.novaRodada(somMutado)
  }
  rodadaAnteriorRef.current = gincana.rodada_atual
}, [gincana?.rodada_atual, somMutado])

// Som de acerto ou erro quando a pontuação total das equipes muda
useEffect(() => {
  if (!Array.isArray(equipes) || equipes.length === 0) return
  const somaAtual = equipes.reduce((acc, eq) => acc + (Number(eq.pontuacao) || 0), 0)

  if (pontosAnterioresRef.current !== null && somaAtual !== pontosAnterioresRef.current) {
    if (somaAtual > pontosAnterioresRef.current) {
      sonsGincana.acerto(somMutado)
    } else {
      sonsGincana.erro(somMutado)
    }
  }
  pontosAnterioresRef.current = somaAtual
}, [equipes, somMutado])

// Tique-taque nos últimos 5 segundos do tempoLocal
useEffect(() => {
  if (!gincana?.cronometro_rodando || typeof tempoLocal !== 'number') {
    segundoAnteriorRef.current = tempoLocal
    return
  }

  if (segundoAnteriorRef.current !== tempoLocal && tempoLocal > 0 && tempoLocal <= 5) {
    sonsGincana.tick(somMutado)
  }
  segundoAnteriorRef.current = tempoLocal
}, [tempoLocal, gincana?.cronometro_rodando, somMutado])

  const carregarDados = useCallback(async () => {
    if (!id) return

    const [{ data: g }, { data: eqs }, { data: resps }] = await Promise.all([
      supabase.from('gincanas').select('*').eq('id', id).single(),
      supabase
        .from('gincana_equipes')
        .select('*')
        .eq('gincana_id', id)
        .order('pontuacao', { ascending: false }),
      supabase.from('gincana_respostas').select('*').eq('gincana_id', id),
    ])

    if (g) {
      setGincana(g)
      setTempoLocal(g.cronometro_segundos ?? 30)

      if (g.questao_atual_id) {
        const { data: q } = await supabase
          .from('gincana_questoes')
          .select('*')
          .eq('id', g.questao_atual_id)
          .single()
        setQuestaoAtual(q || null)
      } else {
        setQuestaoAtual(null)
      }
    }
    if (eqs) setEquipes(eqs)
    if (resps) setRespostas(resps)
  }, [id])

  useEffect(() => {
    carregarDados()

    const channel = supabase
      .channel(`telao-gincana-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gincanas', filter: `id=eq.${id}` },
        () => carregarDados()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gincana_equipes', filter: `gincana_id=eq.${id}` },
        () => carregarDados()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gincana_respostas', filter: `gincana_id=eq.${id}` },
        () => carregarDados()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id, carregarDados])

  useEffect(() => {
    if (!gincana?.cronometro_rodando) return
    const timer = setInterval(() => {
      setTempoLocal((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [gincana?.cronometro_rodando, gincana?.cronometro_atualizado_em])

  function alternarTelaCheia() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.()
      setTelaCheia(true)
    } else {
      document.exitFullscreen?.()
      setTelaCheia(false)
    }const rodadaAnteriorRef = useRef(null)
  const pontosAnterioresRef = useRef(null)
  const segundoAnteriorRef = useRef(null)

  useEffect(() => {
    if (!gincana?.rodada_atual) return
    if (rodadaAnteriorRef.current !== null && rodadaAnteriorRef.current !== gincana.rodada_atual) {
      sonsGincana.novaRodada(somMutado)
    }
    rodadaAnteriorRef.current = gincana.rodada_atual
  }, [gincana?.rodada_atual, somMutado])

  useEffect(() => {
    if (!Array.isArray(equipes) || equipes.length === 0) return
    const somaAtual = equipes.reduce((acc, eq) => acc + (Number(eq.pontuacao) || 0), 0)

    if (pontosAnterioresRef.current !== null && somaAtual !== pontosAnterioresRef.current) {
      if (somaAtual > pontosAnterioresRef.current) {
        sonsGincana.acerto(somMutado)
      } else {
        sonsGincana.erro(somMutado)
      }
    }
    pontosAnterioresRef.current = somaAtual
  }, [equipes, somMutado])

  useEffect(() => {
    if (!gincana?.cronometro_rodando || typeof tempoLocal !== 'number') {
      segundoAnteriorRef.current = tempoLocal
      return
    }

    if (segundoAnteriorRef.current !== tempoLocal && tempoLocal > 0 && tempoLocal <= 5) {
      sonsGincana.tick(somMutado)
    }
    segundoAnteriorRef.current = tempoLocal
  }, [tempoLocal, gincana?.cronometro_rodando, somMutado])
  }

  if (!gincana) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] flex items-center justify-center text-2xl font-black uppercase italic">
        Conectando ao Telão da Gincana...
      </div>
    )
  }

  const nivelInfo =
    NIVEIS_DIFICULDADE.find((n) => n.nivel === gincana.nivel_atual) || NIVEIS_DIFICULDADE[0]
  const modalidadeInfo =
    MODALIDADES_GINCANA.find((m) => m.id === gincana.modalidade_atual) || MODALIDADES_GINCANA[0]
  const categoriaInfo = questaoAtual
    ? CATEGORIAS_GINCANA.find((c) => c.id === questaoAtual.categoria)
    : null
  const equipeAtiva = equipes.find((e) => e.id === gincana.equipe_ativa_id)
  const pontosPergunta =
    gincana.modalidade_atual === 'ouro'
      ? gincana.config_pontuacao?.ouro || 100
      : gincana.config_pontuacao?.[`nivel${gincana.nivel_atual}`] || nivelInfo.pontosPadrao

  const mostrarFeedback =
    gincana.feedback_tela && Date.now() - gincana.feedback_tela.timestamp < 3500

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] font-sans flex flex-col justify-between p-4 md:p-6 relative overflow-hidden select-none">
      {/* OVERLAY DE FEEDBACK (ACERTO / ERRO / OURO) */}
      {mostrarFeedback && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/70 backdrop-blur-sm">
          <div
            className={`px-12 py-10 rounded-[36px] border-4 border-[#1A1A1A] shadow-[10px_10px_0px_0px_rgba(26,26,26,1)] text-center animate-bounce ${
              gincana.feedback_tela.tipo === 'acerto'
                ? 'bg-[#4ADE80] text-[#1A1A1A]'
                : gincana.feedback_tela.tipo === 'ouro'
                ? 'bg-[#FFDE03] text-[#1A1A1A]'
                : 'bg-[#FF0080] text-white'
            }`}
          >
            {gincana.feedback_tela.tipo === 'erro' ? (
              <XCircle className="w-20 h-20 mx-auto mb-3" strokeWidth={2.5} />
            ) : (
              <CheckCircle2 className="w-20 h-20 mx-auto mb-3" strokeWidth={2.5} />
            )}
            <h2 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter">
              {gincana.feedback_tela.tipo === 'acerto'
                ? 'RESPOSTA CERTA!'
                : gincana.feedback_tela.tipo === 'ouro'
                ? 'PERGUNTA DE OURO!'
                : 'NÃO FOI DESSA VEZ!'}
            </h2>
            {gincana.feedback_tela.equipeNome && (
              <p className="text-2xl md:text-3xl font-black mt-3 uppercase">
                {gincana.feedback_tela.equipeNome}{' '}
                {gincana.feedback_tela.pontos > 0
                  ? `+${gincana.feedback_tela.pontos} PTS`
                  : gincana.feedback_tela.pontos < 0
                  ? `${gincana.feedback_tela.pontos} PTS`
                  : ''}
              </p>
            )}
          </div>
        </div>
      )}

      {/* BARRA SUPERIOR ESTILO P&V */}
      <header className="bg-white border-4 border-[#1A1A1A] rounded-3xl shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] px-5 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#FFDE03] border-4 border-[#1A1A1A] rounded-xl flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]">
            <Trophy className="w-6 h-6 text-[#1A1A1A]" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg md:text-2xl font-black uppercase italic tracking-tighter leading-none">
              {gincana.titulo}
            </h1>
            <p className="text-xs font-black uppercase tracking-wider text-[#1A1A1A]/60 mt-1">
              GINCANA MATEMÁTICA — <span className="text-[#FF0080]">P&V</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <span className="px-3.5 py-1.5 rounded-xl bg-[#FDFBF7] border-2 border-[#1A1A1A] text-xs md:text-sm font-black uppercase">
            Rodada {gincana.rodada_atual}/{gincana.total_rodadas}
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-[#A78BFA] text-white border-2 border-[#1A1A1A] text-xs md:text-sm font-black uppercase">
            Nível {gincana.nivel_atual}: {nivelInfo.nome}
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-[#FFDE03] text-[#1A1A1A] border-2 border-[#1A1A1A] text-xs md:text-sm font-black uppercase">
            {pontosPergunta} PTS
          </span>

          {/* Cronômetro */}
          <div
            className={`flex items-center gap-2 px-4 py-1.5 rounded-xl font-black text-xl md:text-2xl border-4 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] transition ${
              tempoLocal <= 5 && gincana.cronometro_rodando
                ? 'bg-[#FF0080] text-white animate-pulse'
                : 'bg-[#70E0BB] text-[#1A1A1A]'
            }`}
          >
            <Clock className="w-5 h-5" strokeWidth={3} />
            <span>{String(tempoLocal).padStart(2, '0')}s</span>
          </div>

          <button
  type="button"
  onClick={() => setSomMutado((prev) => !prev)}
  className="p-2.5 rounded-xl bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] hover:bg-[#FFDE03] transition"
  title={somMutado ? 'Ativar sons' : 'Silenciar sons'}
>
  {somMutado ? (
    <VolumeX className="w-5 h-5" strokeWidth={2} />
  ) : (
    <Volume2 className="w-5 h-5" strokeWidth={2} />
  )}
</button>

<button
  type="button"
  onClick={alternarTelaCheia}
  title="Tela Cheia"
  className="p-2.5 rounded-xl bg-[#1A1A1A] text-white border-2 border-[#1A1A1A] hover:bg-[#FFDE03] hover:text-[#1A1A1A] transition"
>
  {telaCheia ? (
    <Minimize2 className="w-5 h-5" strokeWidth={2} />
  ) : (
    <Maximize2 className="w-5 h-5" strokeWidth={2} />
  )}
</button>
        </div>
      </header>

      {/* PALCO CENTRAL */}
      <main className="flex-1 flex flex-col items-center justify-center py-6">
        {gincana.tela_estado === 'podio' ? (
          <PodioFinal gincana={gincana} equipes={equipes} respostas={respostas} somMutado={somMutado} />
        ) : gincana.tela_estado === 'aguardando' ? (
          <div className="bg-white border-4 border-[#1A1A1A] rounded-[40px] p-10 md:p-14 shadow-[10px_10px_0px_0px_rgba(26,26,26,1)] text-center max-w-2xl">
            <div className="w-20 h-20 bg-[#FFDE03] border-4 border-[#1A1A1A] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] animate-bounce">
              <Sparkles className="w-10 h-10 text-[#1A1A1A]" strokeWidth={2.5} />
            </div>
            <h2 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-4">
              Preparem as Equipes!
            </h2>
            <p className="text-lg md:text-2xl font-bold text-[#1A1A1A]/75 mb-6">
              Aguardando o professor iniciar a próxima rodada pelo painel de controle.
            </p>
            <div className="inline-block bg-[#70E0BB] border-4 border-[#1A1A1A] rounded-full px-6 py-2 text-sm font-black uppercase">
              Modo Auditório Ativo • Tempo Real
            </div>
          </div>
        ) : gincana.tela_estado === 'ranking' ? (
          <div className="w-full max-w-3xl bg-white border-4 border-[#1A1A1A] rounded-[40px] p-8 shadow-[10px_10px_0px_0px_rgba(26,26,26,1)]">
            <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter text-center mb-6 border-b-4 border-[#FFDE03] pb-3">
              🏆 Classificação Geral
            </h2>
            <div className="space-y-3">
              {equipes.map((eq, idx) => {
                const cor = obterEstiloCor(eq.cor)
                return (
                  <div
                    key={eq.id}
                    className="flex items-center justify-between bg-[#FDFBF7] border-4 border-[#1A1A1A] rounded-2xl px-6 py-4 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl font-black italic text-[#FF0080] w-10">
                        {idx + 1}º
                      </span>
                      <span
                        className="w-6 h-6 rounded-full border-2 border-[#1A1A1A]"
                        style={{ backgroundColor: cor.hex }}
                      />
                      <span className="text-2xl font-black uppercase">{eq.nome}</span>
                    </div>
                    <span className="text-3xl font-black bg-[#FFDE03] border-2 border-[#1A1A1A] px-4 py-1 rounded-xl">
                      {eq.pontuacao} PTS
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          /* TELA DE PERGUNTA / RESPOSTA REVELADA */
          <div className="w-full max-w-5xl">
            <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFDE03] border-2 border-[#1A1A1A] font-black text-sm uppercase shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]">
                <Zap className="w-4 h-4" /> {modalidadeInfo.nome}
              </span>
              {categoriaInfo && (
                <span className="px-4 py-1.5 rounded-full bg-white border-2 border-[#1A1A1A] text-sm font-black uppercase shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]">
                  {categoriaInfo.emoji} {categoriaInfo.nome}
                </span>
              )}
              {equipeAtiva && (
                <span
                  className="px-5 py-1.5 rounded-full text-white font-black text-sm uppercase tracking-wider border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]"
                  style={{ backgroundColor: obterEstiloCor(equipeAtiva.cor).hex }}
                >
                  Vez de: {equipeAtiva.nome}
                </span>
              )}
            </div>

            <div className="bg-white border-4 border-[#1A1A1A] rounded-[36px] p-6 md:p-10 shadow-[10px_10px_0px_0px_rgba(26,26,26,1)] text-center">
              <h2 className="text-2xl md:text-5xl font-black leading-tight text-[#1A1A1A]">
                {questaoAtual?.enunciado || 'Selecione uma pergunta no controle do professor.'}
              </h2>

              <VisualizadorQuestao dadosVisuais={questaoAtual?.dados_visuais} />

              {questaoAtual?.alternativas && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                  {questaoAtual.alternativas.map((alt, idx) => {
                    const letra = String.fromCharCode(65 + idx)
                    const ehCorreta =
                      gincana.tela_estado === 'resposta_revelada' &&
                      alt === questaoAtual.resposta_correta

                    return (
                      <div
                        key={idx}
                        className={`flex items-center gap-4 px-6 py-4 rounded-2xl border-4 border-[#1A1A1A] text-left transition-all shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] ${
                          ehCorreta
                            ? 'bg-[#4ADE80] text-[#1A1A1A] scale-105'
                            : 'bg-[#FDFBF7] text-[#1A1A1A]'
                        }`}
                      >
                        <span className="w-10 h-10 rounded-xl bg-[#1A1A1A] text-[#FFDE03] flex items-center justify-center font-black text-xl shrink-0">
                          {letra}
                        </span>
                        <span className="text-xl md:text-2xl font-black">{alt}</span>
                      </div>
                    )
                  })}
                </div>
              )}

              {gincana.tela_estado === 'resposta_revelada' && questaoAtual && (
                <div className="mt-8 bg-[#70E0BB] border-4 border-[#1A1A1A] rounded-2xl p-5 text-left shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]">
                  <p className="text-xs uppercase tracking-widest font-black text-[#1A1A1A]/70">
                    Resposta Correta
                  </p>
                  <p className="text-2xl md:text-3xl font-black text-[#1A1A1A] mt-1">
                    {questaoAtual.resposta_correta}
                  </p>
                  <p className="text-sm md:text-base font-bold text-[#1A1A1A]/90 mt-2">
                    💡 {questaoAtual.explicacao}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* PLACAR FIXO NO RODAPÉ */}
      {gincana.tela_estado !== 'podio' && (
        <footer className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {equipes.map((eq, idx) => {
            const cor = obterEstiloCor(eq.cor)
            const ativa = eq.id === gincana.equipe_ativa_id
            return (
              <div
                key={eq.id}
                className={`rounded-2xl p-3 border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] transition-all flex items-center justify-between ${
                  ativa ? 'scale-105 text-white' : 'bg-white text-[#1A1A1A]'
                }`}
                style={ativa ? { backgroundColor: cor.hex } : undefined}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-4 h-4 rounded-full shrink-0 border-2 border-[#1A1A1A]"
                    style={{ backgroundColor: cor.hex }}
                  />
                  <div className="truncate">
                    <p className="text-xs font-black uppercase truncate">
                      {idx + 1}º {eq.nome}
                    </p>
                    <p className={`text-[10px] font-bold ${ativa ? 'text-white/90' : 'text-[#1A1A1A]/60'}`}>
                      ✅ {eq.acertos} • ❌ {eq.erros}
                    </p>
                  </div>
                </div>
                <span className="text-xl md:text-2xl font-black bg-[#FFDE03] text-[#1A1A1A] border-2 border-[#1A1A1A] px-2 py-0.5 rounded-lg ml-2">
                  {eq.pontuacao}
                </span>
              </div>
            )
          })}
        </footer>
      )}
    </div>
  )
}