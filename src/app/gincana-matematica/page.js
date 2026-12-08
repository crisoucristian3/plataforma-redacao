'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
  PlusCircle,
  Trophy,
  Tv,
  Gamepad2,
  Trash2,
  ArrowLeft,
  Sparkles,
} from 'lucide-react'
import { supabase } from './data/supabaseGincana'
import { garantirBancoQuestoesPopulado } from './data/bancoQuestoesBase'

export default function HubGincanaMatematicaPage() {
  const [gincanas, setGincanas] = useState([])
  const [carregando, setCarregando] = useState(true)

  const carregarGincanas = useCallback(async () => {
    setCarregando(true)
    await garantirBancoQuestoesPopulado(supabase)

    const { data, error } = await supabase
      .from('gincanas')
      .select('*')
      .order('criado_em', { ascending: false })

    if (!error && data) {
      setGincanas(data)
    }
    setCarregando(false)
  }, [])

  useEffect(() => {
    carregarGincanas()
  }, [carregarGincanas])

  async function excluirGincana(id) {
    if (!confirm('Tem a certeza de que pretende eliminar esta gincana?')) return
    await supabase.from('gincanas').delete().eq('id', id)
    setGincanas((prev) => prev.filter((g) => g.id !== id))
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] font-sans p-4 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* CABEÇALHO */}
        <header className="bg-white border-4 border-[#1A1A1A] rounded-[32px] p-5 md:p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/painel-professor"
              className="inline-flex items-center gap-2 font-black uppercase italic text-xs md:text-sm text-[#1A1A1A]/75 hover:text-[#FF0080] mb-2 transition group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" strokeWidth={3} />
              Voltar ao Painel Docente
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#FFDE03] border-4 border-[#1A1A1A] rounded-2xl flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]">
                <Trophy className="w-6 h-6 text-[#1A1A1A]" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter">
                  Gincana Matemática
                </h1>
                <p className="text-xs md:text-sm font-black uppercase text-[#FF0080]">
                  Game Show Ao Vivo • Ponto e Vírgula
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/gincana-matematica/criar"
            className="inline-flex items-center gap-2 bg-[#1A1A1A] text-[#FFDE03] hover:bg-[#FF0080] hover:text-white border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] px-5 py-3.5 rounded-2xl font-black uppercase italic text-xs md:text-sm transition"
          >
            <PlusCircle className="w-5 h-5" /> Nova Gincana
          </Link>
        </header>

        {/* LISTA DE GINCANAS */}
        {carregando ? (
          <div className="bg-white border-4 border-[#1A1A1A] rounded-[32px] p-10 text-center font-black uppercase italic text-lg shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]">
            A carregar gincanas...
          </div>
        ) : gincanas.length === 0 ? (
          <div className="bg-white border-4 border-[#1A1A1A] rounded-[36px] p-10 md:p-14 text-center shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] max-w-xl mx-auto">
            <Sparkles className="w-12 h-12 mx-auto mb-3 text-[#FF0080]" strokeWidth={2.5} />
            <h2 className="text-2xl md:text-3xl font-black uppercase italic mb-2">
              Nenhuma gincana criada ainda
            </h2>
            <p className="font-bold text-sm md:text-base text-[#1A1A1A]/75 mb-6">
              Crie a primeira gincana para a sua turma e controle tudo em tempo real.
            </p>
            <Link
              href="/gincana-matematica/criar"
              className="inline-flex items-center gap-2 bg-[#FFDE03] text-[#1A1A1A] border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] px-6 py-3 rounded-2xl font-black uppercase italic text-sm"
            >
              <PlusCircle className="w-5 h-5" /> Criar Primeira Gincana
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gincanas.map((g, idx) => {
              const coresCard = ['bg-[#70E0BB]', 'bg-[#FFDE03]', 'bg-[#A78BFA]', 'bg-[#FFA07A]']
              const corFundo = coresCard[idx % coresCard.length]

              return (
                <div
                  key={g.id}
                  className={`${corFundo} border-4 border-[#1A1A1A] rounded-[32px] p-6 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-3 py-1 rounded-full bg-white border-2 border-[#1A1A1A] text-[11px] font-black uppercase">
                        {g.status === 'finalizada'
                          ? '🏆 Finalizada'
                          : g.status === 'em_andamento'
                          ? '⚡ Em Andamento'
                          : '📝 Pronta'}
                      </span>
                      <button
                        onClick={() => excluirGincana(g.id)}
                        title="Eliminar gincana"
                        className="p-2 rounded-xl bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] hover:bg-[#FF0080] hover:text-white transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h2 className="text-2xl font-black uppercase italic text-[#1A1A1A] leading-tight mb-1">
                      {g.titulo}
                    </h2>
                    <p className="font-black text-xs uppercase text-[#1A1A1A]/75 mb-4">
                      {g.turma || 'Turma'} • {g.total_rodadas} Rodadas
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <Link
                      href={`/gincana-matematica/${g.id}/controle`}
                      className="flex items-center justify-center gap-1.5 bg-[#1A1A1A] text-[#FFDE03] hover:bg-white hover:text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] py-2.5 px-3 rounded-xl font-black uppercase italic text-xs transition"
                    >
                      <Gamepad2 className="w-4 h-4" /> Controlar
                    </Link>
                    <Link
                      href={`/gincana-matematica/${g.id}/telao`}
                      target="_blank"
                      className="flex items-center justify-center gap-1.5 bg-white text-[#1A1A1A] hover:bg-[#FFDE03] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] py-2.5 px-3 rounded-xl font-black uppercase italic text-xs transition"
                    >
                      <Tv className="w-4 h-4" /> Telão
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}