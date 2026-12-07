'use client'

import { useState, useEffect,useRef } from 'react'
import { Trophy, Medal, Target, BarChart3, Sparkles, RotateCcw } from 'lucide-react'
import { obterEstiloCor, CATEGORIAS_GINCANA } from '../data/constantesGincana'
import { sonsGincana } from '../data/sonsGincana'
export default function PodioFinal({ gincana, equipes, respostas, somMutado = false }) {
  const ranking = [...equipes].sort((a, b) => b.pontuacao - a.pontuacao)
  const campea = ranking[0]
  const temTerceiro = Boolean(ranking[2])
  const totalRespondidas = respostas.length

  // 0 = Tambores | 1 = 3º | 2 = 2º | 3 = Suspense 1º | 4 = Campeã + Confetes + Stats
  const [etapa, setEtapa] = useState(0)

  const tocouTamboresRef = useRef(false)
  const tocouVitoriaRef = useRef(false)

  useEffect(() => {
    // Etapa 3 = Suspense 1º lugar: começa o rufar de tambores
    if (etapa === 2 && !tocouTamboresRef.current) {
      tocouTamboresRef.current = true
      sonsGincana.rufosTambores(somMutado)
    }

    // Etapa 4 = Campeã revelada: encerra qualquer rufar pendente e toca a vitória
    if (etapa === 4 && !tocouVitoriaRef.current) {
      tocouVitoriaRef.current = true
      sonsGincana.pararTambores?.()
      sonsGincana.vitoria(somMutado)
    }
  }, [etapa, somMutado])
  useEffect(() => {
    const timers = []

    if (temTerceiro) {
      timers.push(setTimeout(() => setEtapa(1), 2200))
      timers.push(setTimeout(() => setEtapa(2), 4800))
      timers.push(setTimeout(() => setEtapa(3), 7400))
      timers.push(setTimeout(() => setEtapa(4), 10200))
    } else {
      timers.push(setTimeout(() => setEtapa(2), 2200))
      timers.push(setTimeout(() => setEtapa(3), 4800))
      timers.push(setTimeout(() => setEtapa(4), 7600))
    }

    return () => timers.forEach(clearTimeout)
  }, [temTerceiro])

  const statsCategorias = CATEGORIAS_GINCANA.map((cat) => {
    const daCat = respostas.filter((r) => r.categoria === cat.id)
    const acertos = daCat.filter((r) => r.acertou).length
    return {
      ...cat,
      total: daCat.length,
      acertos,
      taxa: daCat.length > 0 ? Math.round((acertos / daCat.length) * 100) : 0,
    }
  }).filter((c) => c.total > 0)

  function obterTituloSuspense() {
    if (etapa === 0) return '🥁 Rufem os Tambores...'
    if (etapa === 1) return '🥉 Em 3º Lugar...'
    if (etapa === 2) return '🥈 Em 2º Lugar...'
    if (etapa === 3) return '✨ E a Grande Campeã é...'
    return campea ? `🏆 ${campea.nome} Campeã!` : 'Gincana Encerrada!'
  }

  const confetes = Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: `${(i * 3.7) % 100}%`,
    delay: `${(i % 7) * 0.25}s`,
    duracao: `${2.5 + (i % 4) * 0.6}s`,
    cor: ['#FFDE03', '#FF0080', '#70E0BB', '#A78BFA', '#4ADE80', '#38BDF8'][i % 6],
  }))

  return (
    <div className="w-full max-w-6xl mx-auto text-center relative text-[#1A1A1A]">
      <style jsx>{`
        @keyframes subirPodio {
          0% {
            opacity: 0;
            transform: translateY(60px) scale(0.85);
          }
          70% {
            opacity: 1;
            transform: translateY(-8px) scale(1.03);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes cairConfete {
          0% {
            transform: translateY(-20px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(85vh) rotate(540deg);
            opacity: 0;
          }
        }
        .anim-subir {
          animation: subirPodio 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .anim-confete {
          animation: cairConfete linear infinite;
        }
      `}</style>

      {/* Chuva de Confetes na Etapa 4 */}
      {etapa === 4 && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-40">
          {confetes.map((c) => (
            <span
              key={c.id}
              className="anim-confete absolute top-0 w-3.5 h-3.5 rounded-sm border border-[#1A1A1A]"
              style={{
                left: c.left,
                backgroundColor: c.cor,
                animationDelay: c.delay,
                animationDuration: c.duracao,
              }}
            />
          ))}
        </div>
      )}

      {/* Selo Superior */}
      <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#FFDE03] border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] text-[#1A1A1A] font-black text-xs md:text-sm uppercase tracking-widest mb-5">
        <Trophy className="w-4 h-4" strokeWidth={3} /> Grande Resultado Final
      </div>

      {/* Título Dinâmico */}
      <h1
        className={`text-4xl md:text-6xl font-black uppercase italic tracking-tighter text-[#1A1A1A] mb-2 transition-all duration-500 ${
          etapa === 3 ? 'animate-pulse text-[#FF0080] scale-105' : ''
        }`}
      >
        {obterTituloSuspense()}
      </h1>
      <p className="text-[#1A1A1A]/70 font-bold text-base md:text-lg mb-8">
        {gincana.titulo} • {totalRespondidas} perguntas respondidas
      </p>

      {/* Pódio Top 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end mb-10 min-h-[290px]">
        {[
          { eq: ranking[1], posicao: 2, etapaMinima: 2 },
          { eq: ranking[0], posicao: 1, etapaMinima: 4 },
          { eq: ranking[2], posicao: 3, etapaMinima: 1 },
        ].map(({ eq, posicao, etapaMinima }, idx) => {
          if (!eq) return <div key={idx} />

          const revelado = etapa >= etapaMinima
          const emSuspenseCampeao = posicao === 1 && etapa === 3
          const cor = obterEstiloCor(eq.cor)
          const totalEq = eq.acertos + eq.erros
          const perc = totalEq > 0 ? Math.round((eq.acertos / totalEq) * 100) : 0

          if (!revelado) {
            return (
              <div
                key={eq.id}
                className={`rounded-[30px] p-6 border-4 border-dashed border-[#1A1A1A] flex flex-col items-center justify-center min-h-[230px] transition-all duration-500 ${
                  emSuspenseCampeao
                    ? 'bg-[#FFDE03] md:-translate-y-4 animate-pulse shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]'
                    : 'bg-white/60 opacity-60'
                }`}
              >
                <Sparkles
                  className={`w-12 h-12 mb-3 text-[#1A1A1A] ${
                    emSuspenseCampeao ? 'animate-spin' : ''
                  }`}
                />
                <span className="text-sm font-black uppercase tracking-widest text-[#1A1A1A]">
                  {posicao}º Lugar
                </span>
                <p className="text-2xl font-black uppercase italic text-[#1A1A1A] mt-2">
                  {emSuspenseCampeao ? 'Quem será?' : '???'}
                </p>
              </div>
            )
          }

          return (
            <div
              key={eq.id}
              style={{
                borderRadius: '32px',
                backgroundColor: cor.hex,
              }}
              className={`anim-subir p-6 border-4 border-[#1A1A1A] shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] text-[#1A1A1A] ${
                posicao === 1 ? 'md:-translate-y-4' : ''
              }`}
            >
              <div className="flex justify-center mb-3">
                {posicao === 1 ? (
                  <Trophy
                    className="w-11 h-11 text-white drop-shadow-[2px_2px_0px_rgba(26,26,26,1)]"
                    strokeWidth={2}
                  />
                ) : (
                  <Medal
                    className="w-10 h-10 text-white drop-shadow-[2px_2px_0px_rgba(26,26,26,1)]"
                    strokeWidth={2}
                  />
                )}
              </div>

              <span className="inline-block px-3 py-0.5 rounded-full bg-[#1A1A1A] text-white text-xs font-black uppercase tracking-wider">
                {posicao}º Lugar
              </span>

              <div className="flex items-center justify-center gap-2 mt-3">
                <span
                  className="w-5 h-5 rounded-full border-2 border-[#1A1A1A] shrink-0"
                  style={{ backgroundColor: cor.hex }}
                />
                <h2 className="text-2xl font-black uppercase italic text-white drop-shadow-[2px_2px_0px_rgba(26,26,26,1)] truncate">
                  {eq.nome}
                </h2>
              </div>

              <div className="my-4 inline-block bg-white border-4 border-[#1A1A1A] rounded-2xl px-5 py-2 shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]">
                <span className="text-4xl font-black text-[#1A1A1A]">{eq.pontuacao}</span>
                <span className="text-sm font-black uppercase ml-1">pts</span>
              </div>

              <div className="text-xs font-black bg-white/90 border-2 border-[#1A1A1A] rounded-xl py-1.5 px-3 text-[#1A1A1A] flex justify-center gap-4">
                <span>{eq.acertos} acertos</span>
                <span>{perc}% precisão</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Estatísticas Gerais */}
      {etapa === 4 && (
        <div className="anim-subir space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {/* Classificação Completa */}
            <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]">
              <h3 className="font-black uppercase italic text-lg text-[#1A1A1A] mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-[#FF0080]" strokeWidth={3} /> Classificação Completa
              </h3>
              <div className="space-y-2.5">
                {ranking.map((eq, i) => {
                  const cor = obterEstiloCor(eq.cor)
                  const tot = eq.acertos + eq.erros
                  const perc = tot > 0 ? Math.round((eq.acertos / tot) * 100) : 0
                  return (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between bg-[#FDFBF7] border-2 border-[#1A1A1A] px-4 py-3 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-black italic text-lg text-[#FF0080] w-7">
                          #{i + 1}
                        </span>
                        <span
                          className="w-4 h-4 rounded-full border-2 border-[#1A1A1A]"
                          style={{ backgroundColor: cor.hex }}
                        />
                        <span className="font-black uppercase text-sm">{eq.nome}</span>
                      </div>
                      <div className="text-xs md:text-sm flex items-center gap-3">
                        <span className="font-bold text-[#1A1A1A]/70">{perc}% acertos</span>
                        <span className="font-black bg-[#FFDE03] border-2 border-[#1A1A1A] px-2.5 py-0.5 rounded-lg">
                          {eq.pontuacao} pts
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Desempenho por Categoria */}
            <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-6 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]">
              <h3 className="font-black uppercase italic text-lg text-[#1A1A1A] mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#A78BFA]" strokeWidth={3} /> Desempenho por Categoria
              </h3>
              {statsCategorias.length === 0 ? (
                <p className="text-sm font-bold text-[#1A1A1A]/60">
                  Nenhuma resposta registrada por categoria ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {statsCategorias.map((cat) => (
                    <div key={cat.id}>
                      <div className="flex justify-between text-xs font-black uppercase mb-1">
                        <span>
                          {cat.emoji} {cat.nome}
                        </span>
                        <span className="text-[#1A1A1A]">
                          {cat.acertos}/{cat.total} ({cat.taxa}%)
                        </span>
                      </div>
                      <div className="w-full h-3.5 bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#4ADE80] transition-all"
                          style={{ width: `${cat.taxa}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setEtapa(0)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A1A1A] text-[#FFDE03] border-2 border-[#1A1A1A] text-xs font-black uppercase italic hover:bg-[#FF0080] hover:text-white transition"
          >
            <RotateCcw className="w-4 h-4" /> Repetir Animação do Pódio
          </button>
        </div>
      )}
    </div>
  )
}