'use client'

import { useState } from 'react'
import { X, PlusCircle, CheckCircle2 } from 'lucide-react'
import { supabase } from '../data/supabaseGincana'
import {
  CATEGORIAS_GINCANA,
  NIVEIS_DIFICULDADE,
  MODALIDADES_GINCANA,
  ANOS_ESCOLARES,
} from '../data/constantesGincana'

export default function ModalNovaQuestao({ aberto, aoFechar, aoSalvar }) {
  const [enunciado, setEnunciado] = useState('')
  const [categoria, setCategoria] = useState('operacoes')
  const [nivel, setNivel] = useState(1)
  const [modalidade, setModalidade] = useState('relampago')
  const [anoEscolar, setAnoEscolar] = useState('5º ano')
  const [alternativas, setAlternativas] = useState(['', '', '', ''])
  const [respostaCorreta, setRespostaCorreta] = useState('')
  const [explicacao, setExplicacao] = useState('')
  const [salvando, setSalvando] = useState(false)

  if (!aberto) return null

  function atualizarAlternativa(index, valor) {
    const novas = [...alternativas]
    novas[index] = valor
    setAlternativas(novas)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!enunciado.trim() || !respostaCorreta.trim()) {
      alert('Preencha o enunciado e a resposta correta.')
      return
    }

    setSalvando(true)
    const alternativasValidas = alternativas.map((a) => a.trim()).filter(Boolean)
    const nivelInfo = NIVEIS_DIFICULDADE.find((n) => n.nivel === Number(nivel))
    const pontosSugeridos = modalidade === 'ouro' ? 100 : (nivelInfo?.pontosPadrao || 10)

    const { data, error } = await supabase
      .from('gincana_questoes')
      .insert([
        {
          ano_escolar: anoEscolar,
          categoria,
          nivel: Number(nivel),
          modalidade,
          enunciado: enunciado.trim(),
          alternativas: alternativasValidas.length >= 2 ? alternativasValidas : null,
          resposta_correta: respostaCorreta.trim(),
          explicacao: explicacao.trim() || 'Resolução explicada pelo professor em sala.',
          pontos_sugeridos: pontosSugeridos,
          criada_por_professor: true,
        },
      ])
      .select()
      .single()

    setSalvando(false)

    if (error) {
      alert('Erro ao salvar questão: ' + error.message)
      return
    }

    // Limpa o formulário e avisa a tela pai
    setEnunciado('')
    setAlternativas(['', '', '', ''])
    setRespostaCorreta('')
    setExplicacao('')
    if (aoSalvar) aoSalvar(data)
    aoFechar()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/15 text-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-amber-400" />
            Criar Nova Pergunta
          </h2>
          <button
            onClick={aoFechar}
            className="p-2 rounded-xl hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-indigo-200 mb-1">
                Categoria
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full bg-slate-800 border border-white/15 rounded-xl px-3 py-2.5 text-sm"
              >
                {CATEGORIAS_GINCANA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-indigo-200 mb-1">
                Nível de Dificuldade
              </label>
              <select
                value={nivel}
                onChange={(e) => setNivel(Number(e.target.value))}
                className="w-full bg-slate-800 border border-white/15 rounded-xl px-3 py-2.5 text-sm"
              >
                {NIVEIS_DIFICULDADE.map((n) => (
                  <option key={n.nivel} value={n.nivel}>
                    Nível {n.nivel} — {n.nome} ({n.pontosPadrao} pts)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-indigo-200 mb-1">
                Modalidade
              </label>
              <select
                value={modalidade}
                onChange={(e) => setModalidade(e.target.value)}
                className="w-full bg-slate-800 border border-white/15 rounded-xl px-3 py-2.5 text-sm"
              >
                {MODALIDADES_GINCANA.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-indigo-200 mb-1">
                Ano Escolar
              </label>
              <select
                value={anoEscolar}
                onChange={(e) => setAnoEscolar(e.target.value)}
                className="w-full bg-slate-800 border border-white/15 rounded-xl px-3 py-2.5 text-sm"
              >
                {ANOS_ESCOLARES.map((ano) => (
                  <option key={ano} value={ano}>
                    {ano}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-indigo-200 mb-1">
              Enunciado da Pergunta *
            </label>
            <textarea
              rows={3}
              required
              value={enunciado}
              onChange={(e) => setEnunciado(e.target.value)}
              placeholder="Ex.: Quanto é 12 × 8 + 4?"
              className="w-full bg-slate-800 border border-white/15 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-indigo-200 mb-1">
              Alternativas (opcional — deixe em branco para pergunta aberta)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {alternativas.map((alt, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={alt}
                  onChange={(e) => atualizarAlternativa(idx, e.target.value)}
                  placeholder={`Alternativa ${String.fromCharCode(65 + idx)}`}
                  className="bg-slate-800 border border-white/15 rounded-xl px-3 py-2 text-sm"
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-300 mb-1">
              Resposta Correta * (se usar alternativas, escreva exatamente igual à alternativa certa)
            </label>
            <input
              type="text"
              required
              value={respostaCorreta}
              onChange={(e) => setRespostaCorreta(e.target.value)}
              placeholder="Ex.: 100"
              className="w-full bg-slate-800 border border-emerald-500/40 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-indigo-200 mb-1">
              Explicação da Resolução (aparece para o professor e ao revelar a resposta)
            </label>
            <textarea
              rows={2}
              value={explicacao}
              onChange={(e) => setExplicacao(e.target.value)}
              placeholder="Ex.: Primeiro multiplicamos 12 × 8 = 96, depois somamos 4 = 100."
              className="w-full bg-slate-800 border border-white/15 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={aoFechar}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 font-bold text-sm transition disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              {salvando ? 'Salvando...' : 'Salvar Pergunta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}