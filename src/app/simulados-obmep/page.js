'use client'
import { useState } from 'react'
import { ArrowLeft, Trophy, PlayCircle, Calculator, Sparkles, GraduationCap } from 'lucide-react'
import SimuladoEngine from '../simulados/SimuladoEngine'

const NIVEIS_OBMEP = [
  {
    id: 'OBMEP_N1',
    titulo: 'Nível 1',
    subtitulo: '6º e 7º anos do Ensino Fundamental',
    descricao: 'Desafios de lógica, geometria e raciocínio matemático para os primeiros anos.',
    corHeader: '#FFDE03',
    corBotao: '#F59E0B',
    badge: 'FUNDAMENTAL I',
    icone: 'calculator'
  },
  {
    id: 'OBMEP_N2',
    titulo: 'Nível 2',
    subtitulo: '8º e 9º anos do Ensino Fundamental',
    descricao: 'Questões olímpicas intermediárias para afiar seu raciocínio antes do Ensino Médio.',
    corHeader: '#70E0BB',
    corBotao: '#10B981',
    badge: 'FUNDAMENTAL II',
    icone: 'sparkles'
  },
  {
    id: 'OBMEP_N3',
    titulo: 'Nível 3',
    subtitulo: 'Ensino Médio',
    descricao: 'Problemas avançados no padrão oficial da OBMEP para estudantes do Ensino Médio.',
    corHeader: '#A78BFA',
    corBotao: '#7C3AED',
    badge: 'ENSINO MÉDIO',
    icone: 'graduation'
  }
]

export default function SimuladosObmepPage() {
  const [nivelAtivo, setNivelAtivo] = useState(null)

  if (nivelAtivo) {
    return (
      <SimuladoEngine
        banca={nivelAtivo.id}
        corBadge={nivelAtivo.corBotao}
        labelPadrao={`OBMEP • ${nivelAtivo.titulo}`}
        limiteQuestoes={20}
        tituloVazio={`OBMEP ${nivelAtivo.titulo} em breve!`}
        mensagemVazio={`Os professores ainda estão cadastrando as questões da OBMEP (${nivelAtivo.titulo} - ${nivelAtivo.subtitulo}). Volte em breve!`}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] p-4 sm:p-6 lg:p-12 text-[#1A1A1A] font-sans">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 font-black uppercase italic mb-8 hover:text-[#FF0080] transition-colors group text-sm md:text-base"
        >
          <ArrowLeft className="group-hover:-translate-x-1 transition-transform" strokeWidth={3} />
          Voltar aos Simulados
        </button>

        <header className="mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 bg-[#FFDE03] border-2 border-[#1A1A1A] px-4 py-1.5 rounded-full font-black uppercase text-xs mb-4 shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]">
            <Trophy size={16} /> Olimpíada Brasileira de Matemática
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase italic tracking-tighter text-[#1A1A1A] border-b-4 md:border-b-8 border-[#F59E0B] inline-block pb-1">
            Simulados OBMEP
          </h1>
          <p className="font-bold text-[#555] text-sm md:text-lg mt-4">
            Escolha o seu nível de escolaridade para começar o treino:
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {NIVEIS_OBMEP.map((nivel) => (
            <div
              key={nivel.id}
              onClick={() => setNivelAtivo(nivel)}
              className="bg-white border-4 border-[#1A1A1A] rounded-[30px] md:rounded-[40px] shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] md:shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] hover:-translate-y-2 hover:shadow-none transition-all cursor-pointer flex flex-col overflow-hidden group"
            >
              <div
                className="h-44 md:h-52 border-b-4 border-[#1A1A1A] relative flex items-center justify-center overflow-hidden"
                style={{ backgroundColor: nivel.corHeader }}
              >
                <div className="absolute top-4 left-4 bg-white text-[#1A1A1A] px-3 py-1 rounded-xl text-[10px] md:text-xs font-black uppercase border-2 border-[#1A1A1A] shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] z-10">
                  {nivel.badge}
                </div>
                {nivel.icone === 'calculator' && (
                  <Calculator size={80} className="text-[#1A1A1A] drop-shadow-md relative z-10 group-hover:rotate-12 transition-transform" />
                )}
                {nivel.icone === 'sparkles' && (
                  <Sparkles size={80} className="text-[#1A1A1A] drop-shadow-md relative z-10 group-hover:rotate-12 transition-transform" />
                )}
                {nivel.icone === 'graduation' && (
                  <GraduationCap size={80} className="text-white drop-shadow-md relative z-10 group-hover:rotate-12 transition-transform" />
                )}
              </div>

              <div className="p-6 md:p-8 flex flex-col flex-1">
                <h3 className="text-2xl md:text-3xl font-black uppercase leading-tight text-[#1A1A1A] mb-1 italic">
                  {nivel.titulo}
                </h3>
                <p className="text-xs md:text-sm font-black uppercase text-[#FF0080] mb-3">
                  {nivel.subtitulo}
                </p>
                <p className="font-bold text-[#555] text-sm mb-6 flex-1">
                  {nivel.descricao}
                </p>
                <button
                  className="w-full py-4 border-4 border-[#1A1A1A] text-white rounded-2xl font-black uppercase text-sm md:text-base flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] group-hover:bg-[#1A1A1A] transition-colors"
                  style={{ backgroundColor: nivel.corBotao }}
                >
                  <PlayCircle size={22} strokeWidth={3} /> Começar {nivel.titulo}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}