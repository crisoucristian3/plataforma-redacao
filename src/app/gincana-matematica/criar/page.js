'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Plus,
  Trash2,
  Rocket,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react'
import { supabase } from '../data/supabaseGincana'
import { garantirBancoQuestoesPopulado } from '../data/bancoQuestoesBase'
import {
  CORES_EQUIPES,
  NIVEIS_DIFICULDADE,
  CATEGORIAS_GINCANA,
  obterEstiloCor,
} from '../data/constantesGincana'
import ModalNovaQuestao from '../components/ModalNovaQuestao'

export default function CriarGincanaPage() {
  const router = useRouter()

  const [titulo, setTitulo] = useState('Gincana Matemática — Turma 5º Ano')
  const [turma, setTurma] = useState('5º Ano')
  const [totalRodadas, setTotalRodadas] = useState(10)
  const [progressaoAutomatica, setProgressaoAutomatica] = useState(true)

  const [equipes, setEquipes] = useState([
    { nome: 'Equipe Azul', cor: 'azul' },
    { nome: 'Equipe Vermelha', cor: 'vermelha' },
    { nome: 'Equipe Verde', cor: 'verde' },
    { nome: 'Equipe Amarela', cor: 'amarela' },
  ])

  const [pontuacao, setPontuacao] = useState({
    nivel1: 10,
    nivel2: 15,
    nivel3: 25,
    nivel4: 40,
    nivel5: 60,
    ouro: 100,
    bonusRapidez: 5,
    penalidadeErro: 0,
  })

  const [questoesBanco, setQuestoesBanco] = useState([])
  const [questoesSelecionadasIds, setQuestoesSelecionadasIds] = useState([])
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState([]) // vazio = todas as categorias
  function alternarCategoria(catId) {
  setCategoriasSelecionadas((prev) =>
    prev.includes(catId) ? prev.filter((item) => item !== catId) : [...prev, catId]
  )
}

function selecionarTodasCategorias() {
  setCategoriasSelecionadas([])
}
  const [modalNovaQuestaoAberto, setModalNovaQuestaoAberto] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const carregarQuestoes = useCallback(async () => {
    await garantirBancoQuestoesPopulado(supabase)
    const { data, error } = await supabase
      .from('gincana_questoes')
      .select('*')
      .order('nivel', { ascending: true })

    if (!error && data) {
      setQuestoesBanco(data)
      setQuestoesSelecionadasIds((prev) => (prev.length === 0 ? data.map((q) => q.id) : prev))
    }
  }, [])

  useEffect(() => {
    carregarQuestoes()
  }, [carregarQuestoes])

  function adicionarEquipe() {
    const proximaCor = CORES_EQUIPES[equipes.length % CORES_EQUIPES.length]
    setEquipes((prev) => [
      ...prev,
      { nome: `Equipe ${proximaCor.nome}`, cor: proximaCor.id },
    ])
  }

  function removerEquipe(index) {
    if (equipes.length <= 2) return
    setEquipes((prev) => prev.filter((_, i) => i !== index))
  }

  function atualizarEquipe(index, campo, valor) {
    setEquipes((prev) =>
      prev.map((eq, i) => (i === index ? { ...eq, [campo]: valor } : eq))
    )
  }

  function alternarQuestao(id) {
    setQuestoesSelecionadasIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const questoesFiltradas =
  categoriasSelecionadas.length === 0
    ? questoesBanco
    : questoesBanco.filter((q) => categoriasSelecionadas.includes(q.categoria))

  async function criarGincana() {
    if (!titulo.trim()) {
      alert('Insira um título para a gincana.')
      return
    }
    if (questoesSelecionadasIds.length === 0) {
      alert('Selecione pelo menos uma pergunta para a gincana.')
      return
    }

    setSalvando(true)

    const primeiraQuestaoId = questoesSelecionadasIds[0]

    const { data: gincanaCriada, error: erroGincana } = await supabase
      .from('gincanas')
      .insert([
        {
          titulo: turma.trim() ? `${titulo.trim()} — ${turma.trim()}` : titulo.trim(),
          total_rodadas: Number(totalRodadas) || 10,
          rodada_atual: 1,
          nivel_atual: 1,
          modalidade_atual: 'relampago',
          progressao_automatica: progressaoAutomatica,
          status: 'em_andamento',
          tela_estado: 'pergunta',
          questao_atual_id: primeiraQuestaoId,
          fila_questoes: questoesSelecionadasIds,
          config_pontuacao: pontuacao,
          cronometro_segundos: 25,
          cronometro_rodando: false,
        },
      ])
      .select()
      .single()

    if (erroGincana || !gincanaCriada) {
      alert('Erro ao criar gincana: ' + (erroGincana?.message || ''))
      setSalvando(false)
      return
    }

    const equipesParaInserir = equipes.map((eq) => ({
      gincana_id: gincanaCriada.id,
      nome: eq.nome.trim() || 'Equipe',
      cor: eq.cor,
      pontuacao: 0,
      acertos: 0,
      erros: 0,
    }))

    const { data: equipesInseridas } = await supabase
      .from('gincana_equipes')
      .insert(equipesParaInserir)
      .select()

    if (equipesInseridas && equipesInseridas.length > 0) {
      await supabase
        .from('gincanas')
        .update({ equipe_ativa_id: equipesInseridas[0].id })
        .eq('id', gincanaCriada.id)
    }

    setSalvando(false)
    router.push(`/gincana-matematica/${gincanaCriada.id}/controle`)
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] font-sans p-4 sm:p-6 md:p-10 pb-24">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* TOPO */}
        <header className="bg-white border-4 border-[#1A1A1A] rounded-[32px] p-5 md:p-7 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]">
          <Link
            href="/gincana-matematica"
            className="inline-flex items-center gap-2 font-black uppercase italic text-xs md:text-sm text-[#1A1A1A]/75 hover:text-[#FF0080] mb-2 transition"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={3} /> Voltar às Gincanas
          </Link>
          <h1 className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter">
            Nova Gincana Matemática
          </h1>
          <p className="text-xs md:text-sm font-black uppercase text-[#FF0080] mt-1">
            Configure a turma, as equipes, a pontuação e as perguntas
          </p>
        </header>

        {/* 1. DADOS BÁSICOS */}
        <section className="bg-white border-4 border-[#1A1A1A] rounded-[32px] p-5 md:p-7 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] space-y-4">
          <h2 className="text-lg font-black uppercase italic border-b-4 border-[#FFDE03] inline-block">
            1. Dados da Gincana
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase mb-1.5">
                Título do Evento
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-xl px-4 py-2.5 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase mb-1.5">
                Turma / Ano Escolar
              </label>
              <input
                type="text"
                value={turma}
                onChange={(e) => setTurma(e.target.value)}
                className="w-full bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-xl px-4 py-2.5 text-sm font-bold"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-3">
              <label className="text-xs font-black uppercase">Total de Rodadas:</label>
              <input
                type="number"
                min={1}
                max={50}
                value={totalRodadas}
                onChange={(e) => setTotalRodadas(e.target.value)}
                className="w-24 bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-xl px-3 py-1.5 text-sm font-black text-center"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs md:text-sm font-black uppercase cursor-pointer bg-[#70E0BB] border-2 border-[#1A1A1A] px-4 py-2 rounded-xl">
              <input
                type="checkbox"
                checked={progressaoAutomatica}
                onChange={(e) => setProgressaoAutomatica(e.target.checked)}
                className="accent-[#1A1A1A] w-4 h-4"
              />
              Progressão automática de dificuldade
            </label>
          </div>
        </section>

        {/* 2. EQUIPES */}
        <section className="bg-white border-4 border-[#1A1A1A] rounded-[32px] p-5 md:p-7 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-black uppercase italic border-b-4 border-[#70E0BB] inline-block">
              2. Equipes ({equipes.length})
            </h2>
            <button
              type="button"
              onClick={adicionarEquipe}
              className="inline-flex items-center gap-1.5 bg-[#FFDE03] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] px-3.5 py-2 rounded-xl text-xs font-black uppercase"
            >
              <Plus className="w-4 h-4" strokeWidth={3} /> Adicionar Equipe
            </button>
          </div>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {equipes.map((eq, idx) => {
              const estiloCor =
                (typeof obterEstiloCor === 'function' && obterEstiloCor(eq.cor)) ||
                CORES_EQUIPES.find((c) => c.id === eq.cor) ||
                { hex: '#3B82F6', nome: eq.cor }

              return (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-2xl p-3"
                >
                  <span
                    className="w-6 h-6 rounded-full border-2 border-[#1A1A1A] shrink-0"
                    style={{ backgroundColor: estiloCor.hex }}
                    title={estiloCor.nome}
                  />

                  <select
                    value={eq.cor}
                    onChange={(e) => atualizarEquipe(idx, 'cor', e.target.value)}
                    className="bg-white border-2 border-[#1A1A1A] rounded-xl px-2.5 py-2 text-xs font-black uppercase"
                  >
                    {CORES_EQUIPES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={eq.nome}
                    onChange={(e) => atualizarEquipe(idx, 'nome', e.target.value)}
                    className="flex-1 bg-white border-2 border-[#1A1A1A] rounded-xl px-3 py-2 text-sm font-bold min-w-0"
                  />

                  {equipes.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removerEquipe(idx)}
                      className="p-2 rounded-xl bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] hover:bg-[#FF0080] hover:text-white transition"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={2} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          
        </section>

        {/* 3. PONTUAÇÃO */}
        <section className="bg-white border-4 border-[#1A1A1A] rounded-[32px] p-5 md:p-7 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] space-y-4">
          <h2 className="text-lg font-black uppercase italic border-b-4 border-[#A78BFA] inline-block">
            3. Pontuação por Nível & Bônus
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {NIVEIS_DIFICULDADE.map((niv) => {
              const chave = `nivel${niv.nivel}`
              return (
                <div key={niv.nivel} className="bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-2xl p-3">
                  <label className="block text-[11px] font-black uppercase text-[#1A1A1A]/75 mb-1">
                    Nível {niv.nivel} ({niv.nome})
                  </label>
                  <input
                    type="number"
                    value={pontuacao[chave]}
                    onChange={(e) =>
                      setPontuacao((prev) => ({ ...prev, [chave]: Number(e.target.value) }))
                    }
                    className="w-full bg-white border-2 border-[#1A1A1A] rounded-xl px-3 py-1.5 text-sm font-black"
                  />
                </div>
              )
            })}

            <div className="bg-[#FFDE03]/40 border-2 border-[#1A1A1A] rounded-2xl p-3">
              <label className="block text-[11px] font-black uppercase mb-1">
                Pergunta de Ouro
              </label>
              <input
                type="number"
                value={pontuacao.ouro}
                onChange={(e) =>
                  setPontuacao((prev) => ({ ...prev, ouro: Number(e.target.value) }))
                }
                className="w-full bg-white border-2 border-[#1A1A1A] rounded-xl px-3 py-1.5 text-sm font-black"
              />
            </div>

            <div className="bg-[#70E0BB]/40 border-2 border-[#1A1A1A] rounded-2xl p-3">
              <label className="block text-[11px] font-black uppercase mb-1">
                Bônus Rapidez
              </label>
              <input
                type="number"
                value={pontuacao.bonusRapidez}
                onChange={(e) =>
                  setPontuacao((prev) => ({ ...prev, bonusRapidez: Number(e.target.value) }))
                }
                className="w-full bg-white border-2 border-[#1A1A1A] rounded-xl px-3 py-1.5 text-sm font-black"
              />
            </div>

            <div className="bg-[#FFA07A]/40 border-2 border-[#1A1A1A] rounded-2xl p-3">
              <label className="block text-[11px] font-black uppercase mb-1">
                Desconto por Erro
              </label>
              <input
                type="number"
                value={pontuacao.penalidadeErro}
                onChange={(e) =>
                  setPontuacao((prev) => ({ ...prev, penalidadeErro: Number(e.target.value) }))
                }
                className="w-full bg-white border-2 border-[#1A1A1A] rounded-xl px-3 py-1.5 text-sm font-black"
              />
            </div>
          </div>
        </section>

        {/* 4. CATEGORIAS E PERGUNTAS */}
        <section className="bg-white border-4 border-[#1A1A1A] rounded-[32px] p-5 md:p-7 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-black uppercase italic border-b-4 border-[#FF0080] inline-block">
              4. Categorias e Perguntas ({questoesSelecionadasIds.length} selecionadas)
            </h2>

            <button
              type="button"
              onClick={() => setModalNovaQuestaoAberto(true)}
              className="inline-flex items-center gap-1.5 bg-[#1A1A1A] text-[#FFDE03] hover:bg-[#FF0080] hover:text-white border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] px-4 py-2 rounded-xl text-xs font-black uppercase italic transition"
            >
              <Plus className="w-4 h-4" /> Criar Pergunta Própria
            </button>
          </div>

          {/* Filtros de Categoria */}
          <div className="flex flex-wrap gap-2">
  <button
    type="button"
    onClick={selecionarTodasCategorias}
    className={`px-3.5 py-1.5 rounded-xl border-2 border-[#1A1A1A] text-xs font-black uppercase transition ${
      categoriasSelecionadas.length === 0
        ? 'bg-[#FFDE03] text-[#1A1A1A] shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
        : 'bg-[#FDFBF7] text-[#1A1A1A]'
    }`}
  >
    <Sparkles className="w-3.5 h-3.5 inline mr-1" strokeWidth={2} /> Todas ({questoesBanco.length})
  </button>

  {CATEGORIAS_GINCANA.map((cat) => {
    const ativa = categoriasSelecionadas.includes(cat.id)
    return (
      <button
        key={cat.id}
        type="button"
        onClick={() => alternarCategoria(cat.id)}
        className={`px-3.5 py-1.5 rounded-xl border-2 border-[#1A1A1A] text-xs font-black uppercase transition ${
          ativa
            ? 'bg-[#70E0BB] text-[#1A1A1A] shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
            : 'bg-[#FDFBF7] text-[#1A1A1A]'
        }`}
      >
        {cat.emoji} {cat.nome}
      </button>
    )
  })}
</div>

          {/* Lista de Perguntas */}
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {questoesFiltradas.map((q) => {
              const marcada = questoesSelecionadasIds.includes(q.id)
              return (
                <div
                  key={q.id}
                  onClick={() => alternarQuestao(q.id)}
                  className={`cursor-pointer rounded-2xl p-3.5 border-2 border-[#1A1A1A] flex items-start gap-3 transition ${
                    marcada ? 'bg-[#FDFBF7] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]' : 'bg-white opacity-55'
                  }`}
                >
                  <div className="mt-0.5 text-[#1A1A1A]">
                    {marcada ? (
                      <CheckSquare className="w-5 h-5 text-[#FF0080]" strokeWidth={2.5} />
                    ) : (
                      <Square className="w-5 h-5" strokeWidth={2.5} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase mb-1">
                      <span className="bg-[#FFDE03] border border-[#1A1A1A] px-2 py-0.5 rounded-md">
                        Nível {q.nivel}
                      </span>
                      <span className="text-[#FF0080]">{q.categoria}</span>
                      <span className="text-[#1A1A1A]/60">• {q.ano_escolar}</span>
                    </div>
                    <p className="text-sm font-black text-[#1A1A1A]">{q.enunciado}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* BOTÃO PRINCIPAL */}
        <div className="flex justify-end">
          <button
            type="button"
            disabled={salvando}
            onClick={criarGincana}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#4ADE80] hover:bg-[#FFDE03] text-[#1A1A1A] border-4 border-[#1A1A1A] shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] px-8 py-4 rounded-2xl font-black uppercase italic text-base md:text-lg transition"
          >
            <Rocket className="w-5 h-5" strokeWidth={3} />
            {salvando ? 'A criar...' : 'Criar Gincana e Abrir Controle'}
          </button>
        </div>
      </div>

      <ModalNovaQuestao
        aberto={modalNovaQuestaoAberto}
        aoFechar={() => setModalNovaQuestaoAberto(false)}
        aoSalvar={(novaQ) => {
          setQuestoesBanco((prev) => [novaQ, ...prev])
          setQuestoesSelecionadasIds((prev) => [novaQ.id, ...prev])
          setModalNovaQuestaoAberto(false)
        }}
      />
    </div>
  )
}