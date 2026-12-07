'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  Play,
  Pause,
  RotateCcw,
  Eye,
  CheckCircle2,
  XCircle,
  SkipForward,
  Trophy,
  Tv,
  Plus,
  Minus,
  Zap,
  ArrowLeft,
  RefreshCw,
  Award,
  QrCode,
  Gamepad2,
} from 'lucide-react'
import { supabase } from '../../data/supabaseGincana'
import {
  obterEstiloCor,
  NIVEIS_DIFICULDADE,
  MODALIDADES_GINCANA,
  CATEGORIAS_GINCANA,
} from '../../data/constantesGincana'
import ModalConectarDispositivo from '../../components/ModalConectarDispositivo'

export default function ControleProfessorPage() {
  const { id } = useParams()

  const [gincana, setGincana] = useState(null)
  const [equipes, setEquipes] = useState([])
  const [questoesFila, setQuestoesFila] = useState([])
  const [indiceFila, setIndiceFila] = useState(0)
  const [bonusRapidezAtivo, setBonusRapidezAtivo] = useState(false)
  const [modalConectarAberto, setModalConectarAberto] = useState(false)
  const [processando, setProcessando] = useState(false)

  const carregarTudo = useCallback(async () => {
    if (!id) return

    const [{ data: g }, { data: eqs }] = await Promise.all([
      supabase.from('gincanas').select('*').eq('id', id).single(),
      supabase
        .from('gincana_equipes')
        .select('*')
        .eq('gincana_id', id)
        .order('pontuacao', { ascending: false }),
    ])

    if (g) {
      setGincana(g)

      if (Array.isArray(g.fila_questoes) && g.fila_questoes.length > 0) {
        const { data: qs } = await supabase
          .from('gincana_questoes')
          .select('*')
          .in('id', g.fila_questoes)

        if (qs) {
          const ordenadas = g.fila_questoes
            .map((qid) => qs.find((q) => q.id === qid))
            .filter(Boolean)
          setQuestoesFila(ordenadas)

          if (g.questao_atual_id) {
            const idx = ordenadas.findIndex((q) => q.id === g.questao_atual_id)
            if (idx >= 0) setIndiceFila(idx)
          }
        }
      }
    }

    if (eqs) setEquipes(eqs)
  }, [id])

  useEffect(() => {
    carregarTudo()

    const channel = supabase
      .channel(`controle-gincana-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gincanas', filter: `id=eq.${id}` },
        () => carregarTudo()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gincana_equipes', filter: `gincana_id=eq.${id}` },
        () => carregarTudo()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id, carregarTudo])

  async function atualizarGincana(campos) {
    setProcessando(true)
    await supabase
      .from('gincanas')
      .update({ ...campos, atualizado_em: new Date().toISOString() })
      .eq('id', id)
    setProcessando(false)
  }

  if (!gincana) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] flex items-center justify-center font-black uppercase italic text-xl">
        A carregar Painel de Controle...
      </div>
    )
  }

  const questaoAtual =
    questoesFila.find((q) => q.id === gincana.questao_atual_id) ||
    questoesFila[indiceFila] ||
    null

  const equipeAtiva = equipes.find((e) => e.id === gincana.equipe_ativa_id) || null
  const nivelInfo =
    NIVEIS_DIFICULDADE.find((n) => n.nivel === gincana.nivel_atual) || NIVEIS_DIFICULDADE[0]
  const modalidadeInfo =
    MODALIDADES_GINCANA.find((m) => m.id === gincana.modalidade_atual) || MODALIDADES_GINCANA[0]

  const pontosBase =
    gincana.modalidade_atual === 'ouro'
      ? gincana.config_pontuacao?.ouro || 100
      : gincana.config_pontuacao?.[`nivel${gincana.nivel_atual}`] || nivelInfo.pontosPadrao

  async function exibirPerguntaNoTelao(questaoAlvo = questaoAtual) {
    if (!questaoAlvo) return
    const mod = MODALIDADES_GINCANA.find((m) => m.id === questaoAlvo.modalidade) || modalidadeInfo
    await atualizarGincana({
      status: 'em_andamento',
      tela_estado: 'pergunta',
      questao_atual_id: questaoAlvo.id,
      nivel_atual: questaoAlvo.nivel || gincana.nivel_atual,
      modalidade_atual: questaoAlvo.modalidade || gincana.modalidade_atual,
      cronometro_segundos: mod.tempo || 30,
      cronometro_rodando: false,
      cronometro_atualizado_em: new Date().toISOString(),
    })
  }

  async function proximaPergunta() {
    if (questoesFila.length === 0) return
    const proximoIdx = (indiceFila + 1) % questoesFila.length
    setIndiceFila(proximoIdx)
    const proxQ = questoesFila[proximoIdx]
    const proximaRodada = Math.min(gincana.rodada_atual + 1, gincana.total_rodadas)

    let novoNivel = proxQ.nivel || gincana.nivel_atual
    if (gincana.progressao_automatica) {
      const proporcao = proximaRodada / gincana.total_rodadas
      if (proporcao > 0.8) novoNivel = 5
      else if (proporcao > 0.6) novoNivel = 4
      else if (proporcao > 0.4) novoNivel = 3
      else if (proporcao > 0.2) novoNivel = 2
      else novoNivel = 1
    }

    const mod = MODALIDADES_GINCANA.find((m) => m.id === proxQ.modalidade) || modalidadeInfo

    await atualizarGincana({
      status: 'em_andamento',
      rodada_atual: proximaRodada,
      nivel_atual: novoNivel,
      modalidade_atual: proxQ.modalidade || gincana.modalidade_atual,
      questao_atual_id: proxQ.id,
      tela_estado: 'pergunta',
      cronometro_segundos: mod.tempo || 30,
      cronometro_rodando: false,
      cronometro_atualizado_em: new Date().toISOString(),
    })
  }

  async function validarResposta(acertou) {
    if (!equipeAtiva) {
      alert('Selecione primeiro qual equipe está a responder!')
      return
    }

    const bonus = acertou && bonusRapidezAtivo ? gincana.config_pontuacao?.bonusRapidez || 5 : 0
    const penalidade = !acertou ? gincana.config_pontuacao?.penalidadeErro || 0 : 0
    const variacao = acertou ? pontosBase + bonus : -penalidade
    const novaPontuacao = Math.max(0, equipeAtiva.pontuacao + variacao)

    setProcessando(true)

    await supabase
      .from('gincana_equipes')
      .update({
        pontuacao: novaPontuacao,
        acertos: acertou ? equipeAtiva.acertos + 1 : equipeAtiva.acertos,
        erros: !acertou ? equipeAtiva.erros + 1 : equipeAtiva.erros,
      })
      .eq('id', equipeAtiva.id)

    await supabase.from('gincana_respostas').insert([
      {
        gincana_id: id,
        equipe_id: equipeAtiva.id,
        questao_id: questaoAtual?.id || null,
        categoria: questaoAtual?.categoria || 'operacoes',
        nivel: gincana.nivel_atual,
        acertou,
        pontos_variacao: variacao,
      },
    ])

    await supabase
      .from('gincanas')
      .update({
        cronometro_rodando: false,
        tela_estado: acertou ? 'resposta_revelada' : gincana.tela_estado,
        feedback_tela: {
          tipo: acertou ? (gincana.modalidade_atual === 'ouro' ? 'ouro' : 'acerto') : 'erro',
          equipeNome: equipeAtiva.nome,
          pontos: variacao,
          timestamp: Date.now(),
        },
        atualizado_em: new Date().toISOString(),
      })
      .eq('id', id)

    setBonusRapidezAtivo(false)
    setProcessando(false)
  }

  async function ajustarPontosManual(equipe, delta) {
    const novaPontuacao = Math.max(0, equipe.pontuacao + delta)
    await supabase
      .from('gincana_equipes')
      .update({ pontuacao: novaPontuacao })
      .eq('id', equipe.id)
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] font-sans p-3 md:p-6 pb-20">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* TOPO: NAVEGAÇÃO + CONECTAR TELÃO */}
        <header className="bg-white border-4 border-[#1A1A1A] rounded-3xl p-4 md:p-5 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/gincana-matematica"
              className="inline-flex items-center gap-1.5 text-xs font-black uppercase italic text-[#1A1A1A]/70 hover:text-[#FF0080] mb-1 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={3} /> Voltar às Gincanas
            </Link>
            <h1 className="text-lg md:text-2xl font-black uppercase italic tracking-tighter leading-tight flex items-center gap-2">
     <Gamepad2 className="w-5 h-5 text-[#1A1A1A] shrink-0" strokeWidth={2} />
  <span>Controle: {gincana.titulo}</span>
</h1>
            <p className="text-xs font-black uppercase text-[#FF0080] mt-0.5">
              Rodada {gincana.rodada_atual}/{gincana.total_rodadas} • Nível {gincana.nivel_atual} ({pontosBase} pts)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setModalConectarAberto(true)}
              className="inline-flex items-center gap-1.5 bg-[#FFDE03] hover:bg-[#1A1A1A] hover:text-[#FFDE03] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] px-3.5 py-2 rounded-xl text-xs font-black uppercase italic transition"
            >
              <QrCode className="w-4 h-4" /> Conectar (QR)
            </button>
            <Link
              href={`/gincana-matematica/${id}/telao`}
              target="_blank"
              className="inline-flex items-center gap-1.5 bg-[#1A1A1A] hover:bg-[#70E0BB] hover:text-[#1A1A1A] text-white border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] px-3.5 py-2 rounded-xl text-xs font-black uppercase italic transition"
            >
              <Tv className="w-4 h-4" /> Abrir Telão
            </Link>
          </div>
        </header>

        {/* 1. SELECIONAR EQUIPE DA VEZ */}
        <section className="bg-white border-4 border-[#1A1A1A] rounded-3xl p-4 md:p-5 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-black uppercase italic tracking-wider border-b-4 border-[#FFDE03]">
              1. Equipe da Vez (Toque para selecionar)
            </h2>
            {equipeAtiva && (
              <span className="text-xs font-black uppercase bg-[#70E0BB] border-2 border-[#1A1A1A] px-2.5 py-0.5 rounded-lg">
                Ativa: {equipeAtiva.nome}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {equipes.map((eq) => {
              const cor = obterEstiloCor(eq.cor)
              const selecionada = eq.id === gincana.equipe_ativa_id
              return (
                <div
                  key={eq.id}
                  onClick={() => atualizarGincana({ equipe_ativa_id: eq.id })}
                  className={`cursor-pointer rounded-2xl p-3 border-4 border-[#1A1A1A] transition ${
                    selecionada
                      ? 'text-white scale-[1.02] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]'
                      : 'bg-[#FDFBF7] hover:bg-[#FFDE03]/20'
                  }`}
                  style={selecionada ? { backgroundColor: cor.hex } : undefined}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black uppercase text-sm truncate">{eq.nome}</span>
                    <span className="font-black text-base bg-[#FFDE03] text-[#1A1A1A] border-2 border-[#1A1A1A] px-2 py-0.5 rounded-lg">
                      {eq.pontuacao}
                    </span>
                  </div>
                  <div
                    className="flex items-center justify-between mt-2.5 pt-2 border-t-2 border-[#1A1A1A]/15"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className={`text-[11px] font-black ${selecionada ? 'text-white' : 'text-[#1A1A1A]/70'}`}>
                      ✅{eq.acertos} ❌{eq.erros}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => ajustarPontosManual(eq, -5)}
                        className="p-1 rounded-lg bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] hover:bg-[#FF0080] hover:text-white transition"
                        title="-5 pontos"
                      >
                        <Minus className="w-3 h-3" strokeWidth={3} />
                      </button>
                      <button
                        onClick={() => ajustarPontosManual(eq, 5)}
                        className="p-1 rounded-lg bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] hover:bg-[#4ADE80] transition"
                        title="+5 pontos"
                      >
                        <Plus className="w-3 h-3" strokeWidth={3} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* 2. PERGUNTA ATUAL + GABARITO */}
        <section className="bg-white border-4 border-[#1A1A1A] rounded-3xl p-4 md:p-5 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black uppercase italic tracking-wider border-b-4 border-[#A78BFA]">
              2. Pergunta Atual ({indiceFila + 1}/{questoesFila.length})
            </h2>
            <div className="flex items-center gap-2">
              <select
                value={gincana.modalidade_atual}
                onChange={(e) => {
                  const mod = MODALIDADES_GINCANA.find((m) => m.id === e.target.value)
                  atualizarGincana({
                    modalidade_atual: e.target.value,
                    cronometro_segundos: mod?.tempo || 30,
                  })
                }}
                className="bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-xl px-2.5 py-1.5 text-xs font-black uppercase"
              >
                {MODALIDADES_GINCANA.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>

              <select
                value={gincana.nivel_atual}
                onChange={(e) => atualizarGincana({ nivel_atual: Number(e.target.value) })}
                className="bg-[#FDFBF7] border-2 border-[#1A1A1A] rounded-xl px-2.5 py-1.5 text-xs font-black uppercase"
              >
                {NIVEIS_DIFICULDADE.map((n) => (
                  <option key={n.nivel} value={n.nivel}>
                    Nível {n.nivel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {questaoAtual ? (
            <div className="bg-[#FDFBF7] border-4 border-[#1A1A1A] rounded-2xl p-4 space-y-3">
              <div className="text-xs font-black uppercase text-[#FF0080]">
                {CATEGORIAS_GINCANA.find((c) => c.id === questaoAtual.categoria)?.emoji}{' '}
                {questaoAtual.categoria} • {questaoAtual.ano_escolar}
              </div>
              <p className="text-base md:text-xl font-black text-[#1A1A1A]">
                {questaoAtual.enunciado}
              </p>

              {/* Gabarito exclusivo do professor */}
              <div className="bg-[#70E0BB] border-2 border-[#1A1A1A] rounded-xl p-3">
                <p className="text-[11px] uppercase tracking-wider font-black text-[#1A1A1A]/75">
                  Gabarito (Só o professor vê até revelar)
                </p>
                <p className="text-lg font-black text-[#1A1A1A] mt-0.5">
                  {questaoAtual.resposta_correta}
                </p>
                <p className="text-xs font-bold text-[#1A1A1A]/85 mt-1">
                  💡 {questaoAtual.explicacao}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm font-bold text-[#1A1A1A]/60">Nenhuma questão na fila.</p>
          )}

          {/* Ações da Pergunta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              disabled={processando}
              onClick={() => exibirPerguntaNoTelao(questaoAtual)}
              className="flex items-center justify-center gap-1.5 bg-[#3B82F6] text-white border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] hover:translate-y-0.5 py-3 rounded-xl font-black uppercase text-xs transition"
            >
              <Zap className="w-4 h-4" /> Exibir no Telão
            </button>

            <button
              disabled={processando}
              onClick={() =>
                atualizarGincana({
                  tela_estado: 'resposta_revelada',
                  cronometro_rodando: false,
                })
              }
              className="flex items-center justify-center gap-1.5 bg-[#FFDE03] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] hover:translate-y-0.5 py-3 rounded-xl font-black uppercase text-xs transition"
            >
              <Eye className="w-4 h-4" /> Revelar Resposta
            </button>

            <button
              disabled={processando}
              onClick={() => exibirPerguntaNoTelao(questaoAtual)}
              className="flex items-center justify-center gap-1.5 bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] hover:translate-y-0.5 py-3 rounded-xl font-black uppercase text-xs transition"
            >
              <RefreshCw className="w-4 h-4" /> Repetir
            </button>

            <button
              disabled={processando}
              onClick={proximaPergunta}
              className="flex items-center justify-center gap-1.5 bg-[#A78BFA] text-white border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] hover:translate-y-0.5 py-3 rounded-xl font-black uppercase text-xs transition"
            >
              <SkipForward className="w-4 h-4" /> Próxima Rodada
            </button>
          </div>
        </section>

        {/* 3. CRONÔMETRO E VALIDAÇÃO */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Cronômetro */}
          <div className="bg-white border-4 border-[#1A1A1A] rounded-3xl p-4 md:p-5 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] space-y-3">
            <h2 className="text-sm font-black uppercase italic tracking-wider border-b-4 border-[#70E0BB] inline-block">
              3. Cronômetro ({gincana.cronometro_segundos}s)
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() =>
                  atualizarGincana({
                    cronometro_rodando: true,
                    cronometro_atualizado_em: new Date().toISOString(),
                  })
                }
                className="flex items-center justify-center gap-1.5 bg-[#4ADE80] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] py-3 rounded-xl font-black uppercase text-xs"
              >
                <Play className="w-4 h-4" /> Iniciar
              </button>
              <button
                onClick={() => atualizarGincana({ cronometro_rodando: false })}
                className="flex items-center justify-center gap-1.5 bg-[#FFDE03] text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] py-3 rounded-xl font-black uppercase text-xs"
              >
                <Pause className="w-4 h-4" /> Pausar
              </button>
              <button
                onClick={() =>
                  atualizarGincana({
                    cronometro_rodando: false,
                    cronometro_segundos: modalidadeInfo.tempo || 30,
                    cronometro_atualizado_em: new Date().toISOString(),
                  })
                }
                className="flex items-center justify-center gap-1.5 bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] py-3 rounded-xl font-black uppercase text-xs"
              >
                <RotateCcw className="w-4 h-4" /> Resetar
              </button>
            </div>
          </div>

          {/* Validar Resposta */}
          <div className="bg-white border-4 border-[#1A1A1A] rounded-3xl p-4 md:p-5 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-black uppercase italic tracking-wider border-b-4 border-[#FF0080]">
                4. Validar Resposta
              </h2>
              <label className="inline-flex items-center gap-1.5 text-xs font-black cursor-pointer">
                <input
                  type="checkbox"
                  checked={bonusRapidezAtivo}
                  onChange={(e) => setBonusRapidezAtivo(e.target.checked)}
                  className="accent-[#FF0080] w-4 h-4"
                />
                + Bônus ({gincana.config_pontuacao?.bonusRapidez || 5} pts)
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={processando}
                onClick={() => validarResposta(true)}
                className="flex items-center justify-center gap-2 bg-[#4ADE80] text-[#1A1A1A] border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] hover:translate-y-0.5 py-3.5 rounded-xl font-black uppercase text-sm transition"
              >
                <CheckCircle2 className="w-5 h-5" strokeWidth={3} /> ACERTOU!
              </button>
              <button
                disabled={processando}
                onClick={() => validarResposta(false)}
                className="flex items-center justify-center gap-2 bg-[#FF0080] text-white border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] hover:translate-y-0.5 py-3.5 rounded-xl font-black uppercase text-sm transition"
              >
                <XCircle className="w-5 h-5" strokeWidth={3} /> ERROU
              </button>
            </div>
          </div>
        </section>

        {/* 4. TELAS ESPECIAIS & ENCERRAMENTO */}
        <section className="bg-white border-4 border-[#1A1A1A] rounded-3xl p-4 md:p-5 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]">
          <h2 className="text-sm font-black uppercase italic tracking-wider border-b-4 border-[#FFA07A] inline-block mb-3">
            5. Telas Especiais & Encerramento
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={() => atualizarGincana({ tela_estado: 'aguardando', cronometro_rodando: false })}
              className="py-2.5 px-3 rounded-xl bg-[#FDFBF7] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] text-xs font-black uppercase"
            >
              Tela de Espera
            </button>
            <button
              onClick={() => atualizarGincana({ tela_estado: 'ranking', cronometro_rodando: false })}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#70E0BB] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] text-xs font-black uppercase"
            >
              <Trophy className="w-4 h-4" /> Ranking
            </button>
            <button
              onClick={() =>
                atualizarGincana({
                  status: gincana.status === 'pausada' ? 'em_andamento' : 'pausada',
                  cronometro_rodando: false,
                })
              }
              className="py-2.5 px-3 rounded-xl bg-[#FFA07A] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] text-xs font-black uppercase"
            >
              {gincana.status === 'pausada' ? 'Retomar' : 'Pausar'}
            </button>
            <button
              onClick={() => {
                if (confirm('Encerrar a gincana e exibir o Pódio Final no Telão?')) {
                  atualizarGincana({
                    status: 'finalizada',
                    tela_estado: 'podio',
                    cronometro_rodando: false,
                  })
                }
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#1A1A1A] text-[#FFDE03] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] hover:bg-[#FF0080] hover:text-white text-xs font-black uppercase italic transition"
            >
              <Award className="w-4 h-4" /> Encerrar & Pódio
            </button>
          </div>
        </section>
      </div>

      <ModalConectarDispositivo
        aberto={modalConectarAberto}
        aoFechar={() => setModalConectarAberto(false)}
        gincanaId={id}
      />
    </div>
  )
}