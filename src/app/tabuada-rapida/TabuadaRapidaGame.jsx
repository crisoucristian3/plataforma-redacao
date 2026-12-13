'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Zap,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Trophy,
  Clock,
  SkipForward,
  Lightbulb,
  ChevronDown,
  X,
  Delete,
  Star,
  ArrowLeft,
  LogOut,
} from 'lucide-react';

/* =========================================================
   CONFIGURAÇÕES E GERADOR DAS 4 OPERAÇÕES — TABUADA RÁPIDA
   ========================================================= */
const TOTAL_QUESTOES = 10;
const STORAGE_KEY = 'pv_tabuada_progresso_v1';

const OPERACOES = [
  { id: 'adicao', label: 'Adição', curto: 'Adição', simbolo: '+' },
  { id: 'subtracao', label: 'Subtração', curto: 'Subtração', simbolo: '−' },
  { id: 'multiplicacao', label: 'Multiplicação', curto: 'Multiplicação', simbolo: '×' },
  { id: 'divisao', label: 'Divisão', curto: 'Divisão', simbolo: '÷' },
  { id: 'misto', label: 'Misto (4 Operações)', curto: 'Misto', simbolo: '±×÷' },
];

const QUESTAO_INICIAL = { a: 2, b: 3, resp: 6, simbolo: '×', tipo: 'multiplicacao' };

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function calcularTempoMaximo(nivelAtual) {
  return Math.max(6, 13 - nivelAtual * 2);
}

function gerarQuestao(modo, nivelAtual) {
  let tipo = modo;

  if (modo === 'misto') {
    const lista = ['adicao', 'subtracao', 'multiplicacao', 'divisao'];
    tipo = lista[rnd(0, lista.length - 1)];
  }

  let a, b, resp, simbolo;

  switch (tipo) {
    case 'adicao': {
      const max = Math.min(10 + nivelAtual * 8, 99);
      a = rnd(1, max);
      b = rnd(1, max);
      resp = a + b;
      simbolo = '+';
      break;
    }

    case 'subtracao': {
      const max = Math.min(12 + nivelAtual * 8, 99);
      const n1 = rnd(2, max);
      const n2 = rnd(1, n1); // Garante resultado >= 0
      a = n1;
      b = n2;
      resp = a - b;
      simbolo = '−';
      break;
    }

    case 'divisao': {
      const maxDivisor = Math.min(4 + nivelAtual * 2, 12);
      b = rnd(1, maxDivisor);
      resp = rnd(1, 10);
      a = b * resp; // Garante divisão 100% exata
      simbolo = '÷';
      break;
    }

    case 'multiplicacao':
    default: {
      const maxA = Math.min(4 + nivelAtual * 3, 12);
      a = rnd(1, maxA);
      b = rnd(1, 10);
      resp = a * b;
      simbolo = '×';
      break;
    }
  }

  return { a, b, resp, simbolo, tipo };
}

/* =========================================================
   PERSISTÊNCIA DE NÍVEIS DESBLOQUEADOS (LOCALSTORAGE)
   ========================================================= */
function carregarProgresso() {
  if (typeof window === 'undefined') return {};
  try {
    const salvo = window.localStorage.getItem(STORAGE_KEY);
    return salvo ? JSON.parse(salvo) : {};
  } catch {
    return {};
  }
}

function obterMaiorNivel(modo) {
  const prog = carregarProgresso();
  return Math.max(1, Number(prog[modo]) || 1);
}

function desbloquearNivel(modo, novoNivel) {
  if (typeof window === 'undefined') return;
  const prog = carregarProgresso();
  const atual = Math.max(1, Number(prog[modo]) || 1);
  if (novoNivel > atual) {
    prog[modo] = novoNivel;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch {
      // Ignora erro de cota/privacidade no navegador
    }
  }
}

/* =========================================================
   COMPONENTE PRINCIPAL — TABUADA RÁPIDA (PONTO E VÍRGULA)
   ========================================================= */
export default function TabuadaRapidaGame({
  onFinishLevel,
  painelHref = '/painel-fundamental',
  onPainel,
  onSair,
}) {
  const [modo, setModo] = useState('multiplicacao');
  const [nivel, setNivel] = useState(1);
  const [idx, setIdx] = useState(1);
  const [pontos, setPontos] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [pulos, setPulos] = useState(5);
  const [dicas, setDicas] = useState(5);

  const [questao, setQuestao] = useState(QUESTAO_INICIAL);
  const [digitado, setDigitado] = useState('');
  const [statusCard, setStatusCard] = useState('normal'); // 'normal' | 'ok' | 'bad'
  const [textoDica, setTextoDica] = useState('');

  const [tempoRestante, setTempoRestante] = useState(calcularTempoMaximo(1));
  const [percentualTempo, setPercentualTempo] = useState(100);

  const [modalFim, setModalFim] = useState(false);
  const [modalNivel, setModalNivel] = useState(false);
  const [modalModo, setModalModo] = useState(false);
  const [modalSair, setModalSair] = useState(false);
  const [maiorNivelModo, setMaiorNivelModo] = useState(1);

  const [dark, setDark] = useState(false);
  const [somAtivo, setSomAtivo] = useState(true);

  // Refs para sincronizar loop do cronômetro e evitar reinícios desnecessários
  const travadoRef = useRef(false);
  const pausadoRef = useRef(false);
  const inicioRef = useRef(0);
  const tempoMaxRef = useRef(calcularTempoMaximo(1));
  const tempoRestantePausaRef = useRef(calcularTempoMaximo(1));
  const rafRef = useRef(null);
  const timeoutRef = useRef(null);
  const audioCtxRef = useRef(null);
  const somAtivoRef = useRef(true);
  const onFinishLevelRef = useRef(onFinishLevel);
  const estadoRef = useRef({
    modo: 'multiplicacao',
    nivel: 1,
    idx: 1,
    acertos: 0,
    pontos: 0,
    questao: QUESTAO_INICIAL,
  });

  useEffect(() => {
    somAtivoRef.current = somAtivo;
  }, [somAtivo]);

  useEffect(() => {
    onFinishLevelRef.current = onFinishLevel;
  }, [onFinishLevel]);

  /* =========================================================
     EFEITOS SONOROS LEVES (WEB AUDIO API)
     ========================================================= */
  const tocarSom = useCallback((tipo) => {
    if (!somAtivoRef.current || typeof window === 'undefined') return;
    try {
      if (!audioCtxRef.current) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const agora = ctx.currentTime;
      const tocarNota = (freq, dur, offset = 0, wave = 'triangle', vol = 0.14) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, agora + offset);
        gain.gain.setValueAtTime(vol, agora + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, agora + offset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(agora + offset);
        osc.stop(agora + offset + dur);
      };

      if (tipo === 'tap') {
        tocarNota(520, 0.05, 0, 'sine', 0.08);
      } else if (tipo === 'ok') {
        tocarNota(587.33, 0.09, 0, 'triangle', 0.14);
        tocarNota(880, 0.16, 0.07, 'triangle', 0.16);
      } else if (tipo === 'bad') {
        tocarNota(240, 0.14, 0, 'sawtooth', 0.12);
        tocarNota(175, 0.22, 0.1, 'sawtooth', 0.12);
      } else if (tipo === 'fanfare') {
        tocarNota(523.25, 0.12, 0, 'triangle', 0.14);
        tocarNota(659.25, 0.12, 0.1, 'triangle', 0.14);
        tocarNota(783.99, 0.12, 0.2, 'triangle', 0.14);
        tocarNota(1046.5, 0.3, 0.3, 'triangle', 0.16);
      }
    } catch {
      // Ignora bloqueio de áudio automático
    }
  }, []);

  /* =========================================================
     CONTROLE DE TIMERS E LOOP DO CRONÔMETRO
     ========================================================= */
  const limparTimers = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    rafRef.current = null;
    timeoutRef.current = null;
  }, []);

  const proximaQuestaoRef = useRef(null);

  const acionarErro = useCallback(() => {
    travadoRef.current = true;
    limparTimers();
    const { questao: q, idx: i, nivel: n, modo: m, acertos: ac, pontos: pts } = estadoRef.current;

    setStatusCard('bad');
    setDigitado(String(q.resp));
    tocarSom('bad');

    timeoutRef.current = setTimeout(() => {
      proximaQuestaoRef.current?.(i + 1, n, m, ac, pts);
    }, 1200);
  }, [limparTimers, tocarSom]);

  const iniciarRelogio = useCallback(() => {
    const tick = () => {
      if (travadoRef.current || pausadoRef.current) return;
      const gasto = (performance.now() - inicioRef.current) / 1000;
      const resta = Math.max(0, tempoMaxRef.current - gasto);

      setTempoRestante(Math.ceil(resta));
      setPercentualTempo((resta / tempoMaxRef.current) * 100);

      if (resta <= 0) {
        acionarErro();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [acionarErro]);

  const carregarProxima = useCallback(
    (proximoIdx, nivelAtual, modoAtual, acertosAtuais, pontosAtuais) => {
      limparTimers();

      if (proximoIdx > TOTAL_QUESTOES) {
        travadoRef.current = true;
        const passou = acertosAtuais >= 6;
        if (passou) {
          tocarSom('fanfare');
          desbloquearNivel(modoAtual, nivelAtual + 1);
        }
        setModalFim(true);

        if (typeof onFinishLevelRef.current === 'function') {
          onFinishLevelRef.current({
            modo: modoAtual,
            nivel: nivelAtual,
            acertos: acertosAtuais,
            total: TOTAL_QUESTOES,
            pontos: pontosAtuais,
            passou,
          });
        }
        return;
      }

      const nova = gerarQuestao(modoAtual, nivelAtual);
      const tMax = calcularTempoMaximo(nivelAtual);

      estadoRef.current = {
        modo: modoAtual,
        nivel: nivelAtual,
        idx: proximoIdx,
        acertos: acertosAtuais,
        pontos: pontosAtuais,
        questao: nova,
      };

      tempoMaxRef.current = tMax;
      inicioRef.current = performance.now();
      travadoRef.current = false;
      pausadoRef.current = false;

      setIdx(proximoIdx);
      setQuestao(nova);
      setDigitado('');
      setStatusCard('normal');
      setTextoDica('');
      setTempoRestante(tMax);
      setPercentualTempo(100);

      iniciarRelogio();
    },
    [limparTimers, tocarSom, iniciarRelogio]
  );

  useEffect(() => {
    proximaQuestaoRef.current = carregarProxima;
  }, [carregarProxima]);

  const iniciarNivel = useCallback(
    (nivelAlvo, modoAlvo, pontosAtuais) => {
      limparTimers();
      pausadoRef.current = false;
      setNivel(nivelAlvo);
      setAcertos(0);
      setModalFim(false);
      setModalNivel(false);
      setModalModo(false);
      setModalSair(false);
      carregarProxima(1, nivelAlvo, modoAlvo, 0, pontosAtuais);
    },
    [limparTimers, carregarProxima]
  );

  const novoJogo = useCallback(
    (modoEscolhido) => {
      const m = modoEscolhido || estadoRef.current.modo;
      setModo(m);
      setPontos(0);
      setPulos(5);
      setDicas(5);
      iniciarNivel(1, m, 0);
    },
    [iniciarNivel]
  );

  // Inicia o jogo ao montar o componente (evita mismatch de hidratação no Next.js)
  useEffect(() => {
    novoJogo('multiplicacao');
    return () => limparTimers();
  }, [novoJogo, limparTimers]);

  /* =========================================================
     INTERAÇÕES DE RESPOSTA, PULO E DICA
     ========================================================= */
  const verificarResposta = useCallback(
    (valorDigitado) => {
      travadoRef.current = true;
      limparTimers();
      const { questao: q, idx: i, nivel: n, modo: m, acertos: ac, pontos: pts } = estadoRef.current;

      if (Number(valorDigitado) === q.resp) {
        const gasto = (performance.now() - inicioRef.current) / 1000;
        const resta = Math.max(0, tempoMaxRef.current - gasto);

        const novosAcertos = ac + 1;
        const novosPontos = pts + 10 + Math.ceil(resta);

        estadoRef.current.acertos = novosAcertos;
        estadoRef.current.pontos = novosPontos;

        setAcertos(novosAcertos);
        setPontos(novosPontos);
        setStatusCard('ok');
        tocarSom('ok');

        timeoutRef.current = setTimeout(() => {
          carregarProxima(i + 1, n, m, novosAcertos, novosPontos);
        }, 600);
      } else {
        acionarErro();
      }
    },
    [limparTimers, tocarSom, carregarProxima, acionarErro]
  );

  const teclar = useCallback(
    (d) => {
      if (travadoRef.current || pausadoRef.current) return;
      const tamanhoResp = String(estadoRef.current.questao.resp).length;
      if (digitado.length >= tamanhoResp) return;

      tocarSom('tap');
      const novoValor = digitado + d;
      setDigitado(novoValor);

      if (novoValor.length === tamanhoResp) {
        verificarResposta(novoValor);
      }
    },
    [digitado, tocarSom, verificarResposta]
  );

  const apagar = useCallback(() => {
    if (travadoRef.current || pausadoRef.current || digitado.length === 0) return;
    tocarSom('tap');
    setDigitado((prev) => prev.slice(0, -1));
  }, [digitado.length, tocarSom]);

  const usarPulo = () => {
    if (travadoRef.current || pausadoRef.current || pulos <= 0) return;
    tocarSom('tap');
    setPulos((p) => p - 1);
    const { idx: i, nivel: n, modo: m, acertos: ac, pontos: pts } = estadoRef.current;
    carregarProxima(i + 1, n, m, ac, pts);
  };

  const usarDica = () => {
    if (travadoRef.current || pausadoRef.current || dicas <= 0) return;
    tocarSom('tap');
    setDicas((d) => d - 1);
    const resp = questao.resp;
    setTextoDica(
      resp >= 10
        ? `💡 Dica: a resposta começa com ${String(resp)[0]}`
        : `💡 Dica: a resposta é um número ${resp % 2 === 0 ? 'par' : 'ímpar'}`
    );
  };

  /* =========================================================
     PAUSA, MODAIS E NAVEGAÇÃO (PAINEL E SAIR)
     ========================================================= */
  const pausarCronometro = useCallback(() => {
    if (!travadoRef.current && !pausadoRef.current) {
      pausadoRef.current = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const gasto = (performance.now() - inicioRef.current) / 1000;
      tempoRestantePausaRef.current = Math.max(0, tempoMaxRef.current - gasto);
    }
  }, []);

  const retomarCronometro = useCallback(() => {
    if (pausadoRef.current) {
      pausadoRef.current = false;
      if (!travadoRef.current) {
        inicioRef.current =
          performance.now() - (tempoMaxRef.current - tempoRestantePausaRef.current) * 1000;
        iniciarRelogio();
      }
    }
  }, [iniciarRelogio]);

  const abrirModalNivel = () => {
    if (modalFim || modalModo || modalSair) return;
    tocarSom('tap');
    pausarCronometro();
    setMaiorNivelModo(Math.max(nivel, obterMaiorNivel(modo)));
    setModalNivel(true);
  };

  const fecharModalNivel = useCallback(() => {
    tocarSom('tap');
    setModalNivel(false);
    retomarCronometro();
  }, [tocarSom, retomarCronometro]);

  const abrirModalModo = () => {
    if (modalFim || modalNivel || modalSair) return;
    tocarSom('tap');
    pausarCronometro();
    setModalModo(true);
  };

  const fecharModalModo = useCallback(() => {
    tocarSom('tap');
    setModalModo(false);
    retomarCronometro();
  }, [tocarSom, retomarCronometro]);

  const abrirModalSair = () => {
    if (modalNivel || modalModo) return;
    tocarSom('tap');
    pausarCronometro();
    setModalSair(true);
  };

  const fecharModalSair = useCallback(() => {
    tocarSom('tap');
    setModalSair(false);
    retomarCronometro();
  }, [tocarSom, retomarCronometro]);

  const irParaPainel = () => {
    tocarSom('tap');
    limparTimers();
    if (typeof onPainel === 'function') {
      onPainel();
    } else if (typeof window !== 'undefined') {
      window.location.assign(painelHref);
    }
  };

  const confirmarSaida = () => {
    tocarSom('tap');
    limparTimers();
    if (typeof onSair === 'function') {
      onSair();
    } else if (typeof window !== 'undefined') {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.assign(painelHref);
      }
    }
  };

  // Suporte ao teclado físico (0-9, Backspace, Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (modalSair) {
        if (e.key === 'Escape') fecharModalSair();
        return;
      }
      if (modalNivel) {
        if (e.key === 'Escape') fecharModalNivel();
        return;
      }
      if (modalModo) {
        if (e.key === 'Escape') fecharModalModo();
        return;
      }
      if (modalFim) return;
      if (e.key >= '0' && e.key <= '9') teclar(e.key);
      else if (e.key === 'Backspace') apagar();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    modalSair,
    modalNivel,
    modalModo,
    modalFim,
    fecharModalSair,
    fecharModalNivel,
    fecharModalModo,
    teclar,
    apagar,
  ]);

  /* =========================================================
     TOKENS DINÂMICOS (CLARO / ESCURO NEOBRUTALISTA)
     ========================================================= */
  const opAtualObj = OPERACOES.find((o) => o.id === modo) || OPERACOES[2];
  const estrelas = acertos >= 9 ? 3 : acertos >= 6 ? 2 : acertos >= 3 ? 1 : 0;
  const passouDeNivel = acertos >= 6;

  const pageBg = dark ? 'bg-[#14141A] text-[#FDFBF7]' : 'bg-[#FDFBF7] text-[#1A1A1A]';
  const surfaceBg = dark ? 'bg-[#22222B] text-[#FDFBF7]' : 'bg-white text-[#1A1A1A]';
  const borderCol = dark ? 'border-[#FDFBF7]' : 'border-[#1A1A1A]';
  const shadowLg = dark
    ? 'shadow-[6px_6px_0px_0px_#000000]'
    : 'shadow-[6px_6px_0px_0px_#1A1A1A]';
  const shadowMd = dark
    ? 'shadow-[4px_4px_0px_0px_#000000]'
    : 'shadow-[4px_4px_0px_0px_#1A1A1A]';
  const shadowSm = dark
    ? 'shadow-[3px_3px_0px_0px_#000000]'
    : 'shadow-[3px_3px_0px_0px_#1A1A1A]';
  const shadowXs = dark
    ? 'shadow-[2px_2px_0px_0px_#000000]'
    : 'shadow-[2px_2px_0px_0px_#1A1A1A]';
  const overlayBg = dark ? 'bg-[#14141A]/90' : 'bg-[#FDFBF7]/90';

  return (
    <div className={`min-h-[100dvh] w-full transition-colors duration-200 select-none ${pageBg}`}>
      <style>{`
        @keyframes pv-shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-7px); }
          60% { transform: translateX(7px); }
        }
        .animate-pv-shake {
          animation: pv-shake 0.32s ease;
        }
      `}</style>

      <div className="relative mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col gap-2.5 px-3.5 py-3">
        {/* BARRA DE NAVEGAÇÃO (PAINEL E SAIR) */}
        <nav className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={irParaPainel}
            title="Voltar ao Painel"
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-[3px] px-3 py-1.5 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={3} />
            <span>Painel</span>
          </button>

          <button
            type="button"
            onClick={abrirModalSair}
            title="Sair do jogo"
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-[3px] bg-[#FF0080] px-3 py-1.5 text-xs font-black uppercase italic text-white transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#1A1A1A] hover:text-[#FFDE03] ${borderCol} ${shadowSm}`}
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={2.8} />
            <span>Sair</span>
          </button>
        </nav>

        {/* CABEÇALHO COMPACTO */}
        <header
          className={`flex items-center justify-between gap-2.5 rounded-[22px] border-[3px] px-3 py-2 ${surfaceBg} ${borderCol} ${shadowMd}`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[3px] bg-[#FFDE03] text-[#1A1A1A] ${borderCol} ${shadowXs}`}
            >
              <Zap className="h-5 w-5" strokeWidth={2.8} />
            </div>
            <div>
              <h1 className="text-[1.05rem] leading-tight font-black uppercase italic tracking-tight">
                Tabuada Rápida
              </h1>
              <p className="text-[0.68rem] leading-none font-black uppercase tracking-wider text-[#FF0080]">
                Ponto e Vírgula
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDark((d) => !d);
                tocarSom('tap');
              }}
              title="Alternar Modo Claro / Escuro"
              aria-label="Alternar tema"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[14px] border-[3px] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
            >
              {dark ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={2.5} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={2.5} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSomAtivo((s) => !s)}
              title="Ativar/Desativar Som"
              aria-label="Alternar som"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[14px] border-[3px] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${
                somAtivo ? surfaceBg : dark ? 'bg-[#323240] opacity-70' : 'bg-[#E5E5E5] opacity-70'
              } ${borderCol} ${shadowSm}`}
            >
              {somAtivo ? (
                <Volume2 className="h-[18px] w-[18px]" strokeWidth={2.5} />
              ) : (
                <VolumeX className="h-[18px] w-[18px]" strokeWidth={2.5} />
              )}
            </button>
          </div>
        </header>

        {/* BARRA DE STATUS (NÍVEL CLICÁVEL, PONTOS E TEMPO) */}
        <div className="grid grid-cols-[1.25fr_1fr_0.9fr] gap-2">
          <button
            type="button"
            onClick={abrirModalNivel}
            title="Escolher nível ou reiniciar"
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-2xl border-[3px] px-2.5 py-1.5 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#70E0BB] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
          >
            <span>Nív {nivel}</span>
            <span className="text-[0.72rem] not-italic opacity-75">
              {idx}/{TOTAL_QUESTOES}
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />
          </button>

          <div
            className={`flex items-center justify-center gap-1.5 rounded-2xl border-[3px] bg-[#FFDE03] px-2.5 py-1.5 text-xs font-black uppercase italic text-[#1A1A1A] ${borderCol} ${shadowSm}`}
          >
            <Trophy className="h-4 w-4 shrink-0" strokeWidth={2.6} />
            <span>{pontos}</span>
          </div>

          <div
            className={`flex items-center justify-center gap-1 rounded-2xl border-[3px] px-2.5 py-1.5 text-xs font-black uppercase italic ${surfaceBg} ${borderCol} ${shadowSm}`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#FF0080]" strokeWidth={2.8} />
            <span>{tempoRestante}s</span>
          </div>
        </div>

        {/* CARD PRINCIPAL DA CONTA */}
        <div
          className={`rounded-[32px] border-4 px-3.5 py-5 text-center text-[clamp(2.1rem,9.5vw,3.1rem)] font-black tracking-tight transition-all duration-150 ${borderCol} ${shadowLg} ${
            statusCard === 'ok'
              ? 'scale-[1.02] bg-[#70E0BB] text-[#1A1A1A]'
              : statusCard === 'bad'
                ? 'animate-pv-shake bg-[#FF0080] text-white'
                : surfaceBg
          }`}
        >
          {questao.a} {questao.simbolo} {questao.b} = {digitado || '?'}
        </div>

        {/* DICA */}
        <p className="min-h-[1.15rem] text-center text-xs font-extrabold">{textoDica}</p>

        {/* BARRA DE TEMPO */}
        <div
          className={`h-3.5 w-full overflow-hidden rounded-full border-[3px] ${surfaceBg} ${borderCol} ${shadowXs}`}
        >
          <div
            className="h-full rounded-full bg-[#FF0080]"
            style={{ width: `${percentualTempo}%` }}
          />
        </div>

        {/* CONTROLES AUXILIARES (PULAR, OPERAÇÃO ÚNICA, DICA) */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={usarPulo}
            disabled={pulos <= 0}
            title="Pular questão"
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-[3px] bg-[#FFDE03] px-3.5 py-2 text-xs font-black uppercase italic text-[#1A1A1A] transition active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${borderCol} ${shadowMd}`}
          >
            <SkipForward className="h-4 w-4" strokeWidth={2.8} />
            <span>{pulos}</span>
          </button>

          <button
            type="button"
            onClick={abrirModalModo}
            title="Trocar operação matemática"
            className={`inline-flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 truncate rounded-2xl border-[3px] px-3 py-2 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FF0080] hover:text-white ${
              dark ? 'bg-[#FFDE03] text-[#1A1A1A]' : 'bg-[#1A1A1A] text-[#FFDE03]'
            } ${borderCol} ${shadowMd}`}
          >
            <span className="truncate">
              {opAtualObj.simbolo} {opAtualObj.curto}
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />
          </button>

          <button
            type="button"
            onClick={usarDica}
            disabled={dicas <= 0}
            title="Pedir uma dica"
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-[3px] bg-[#A78BFA] px-3.5 py-2 text-xs font-black uppercase italic text-[#1A1A1A] transition active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${borderCol} ${shadowMd}`}
          >
            <Lightbulb className="h-4 w-4" strokeWidth={2.8} />
            <span>{dicas}</span>
          </button>
        </div>

        {/* TECLADO NUMÉRICO */}
        <div className="grid min-h-0 flex-1 grid-cols-6 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => teclar(String(n))}
              className={`col-span-2 flex cursor-pointer items-center justify-center rounded-2xl border-[3px] text-2xl font-black transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
            >
              {n}
            </button>
          ))}

          <button
            type="button"
            onClick={() => teclar('0')}
            className={`col-span-3 flex cursor-pointer items-center justify-center rounded-2xl border-[3px] text-2xl font-black transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
          >
            0
          </button>

          <button
            type="button"
            onClick={apagar}
            aria-label="Apagar"
            className={`col-span-3 flex cursor-pointer items-center justify-center rounded-2xl border-[3px] text-2xl font-black transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FF0080] hover:text-white ${
              dark ? 'bg-[#351929] text-[#FDFBF7]' : 'bg-[#FFF0F5] text-[#1A1A1A]'
            } ${borderCol} ${shadowSm}`}
          >
            <Delete className="h-7 w-7" strokeWidth={2.6} />
          </button>
        </div>

        {/* MODAL DE FIM DE NÍVEL */}
        {modalFim && (
          <div
            role="dialog"
            aria-modal="true"
            className={`absolute inset-0 z-30 flex items-center justify-center p-5 backdrop-blur-sm ${overlayBg}`}
          >
            <div
              className={`flex w-full max-w-[360px] flex-col items-center gap-3.5 rounded-[32px] border-4 px-5 py-6 text-center ${surfaceBg} ${borderCol} ${shadowLg}`}
            >
              <span
                className={`rounded-full border-[3px] px-3.5 py-1 text-[0.72rem] font-black uppercase tracking-wider text-[#1A1A1A] ${borderCol} ${
                  passouDeNivel ? 'bg-[#70E0BB]' : 'bg-[#FFA07A]'
                }`}
              >
                {passouDeNivel ? 'Nível Concluído' : 'Tente Novamente'}
              </span>

              <h2 className="text-2xl leading-tight font-black uppercase italic tracking-tight">
                {passouDeNivel ? `Nível ${nivel} Completo!` : 'Quase lá!'}
              </h2>

              <div className="my-1 flex justify-center gap-2.5">
                {[1, 2, 3].map((i) => {
                  const ativa = i <= estrelas;
                  return (
                    <Star
                      key={i}
                      className={`h-11 w-11 transition-transform ${
                        ativa
                          ? 'scale-105 fill-[#FFDE03] text-[#1A1A1A]'
                          : dark
                            ? 'fill-[#323240] text-[#FDFBF7]'
                            : 'fill-[#EFECE6] text-[#1A1A1A]'
                      }`}
                      strokeWidth={2.2}
                    />
                  );
                })}
              </div>

              <p className="text-sm font-extrabold">
                Acertos: {acertos} de {TOTAL_QUESTOES} · Pontos: {pontos}
              </p>

              <button
                type="button"
                onClick={() => {
                  tocarSom('tap');
                  iniciarNivel(passouDeNivel ? nivel + 1 : nivel, modo, pontos);
                }}
                className={`w-full cursor-pointer rounded-2xl border-[3px] bg-[#FFDE03] px-5 py-3.5 text-base font-black uppercase italic text-[#1A1A1A] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FF0080] hover:text-white ${borderCol} ${shadowMd}`}
              >
                {passouDeNivel ? 'Próximo Nível →' : 'Tentar de Novo'}
              </button>

              <div className="grid w-full grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    tocarSom('tap');
                    novoJogo(modo);
                  }}
                  className={`cursor-pointer rounded-2xl border-[3px] px-3 py-2.5 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#70E0BB] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowMd}`}
                >
                  Do Começo
                </button>

                <button
                  type="button"
                  onClick={irParaPainel}
                  className={`cursor-pointer rounded-2xl border-[3px] px-3 py-2.5 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FF0080] hover:text-white ${surfaceBg} ${borderCol} ${shadowMd}`}
                >
                  Ir ao Painel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL DE ESCOLHA DE NÍVEL */}
        {modalNivel && (
          <div
            role="dialog"
            aria-modal="true"
            className={`absolute inset-0 z-30 flex items-center justify-center p-5 backdrop-blur-sm ${overlayBg}`}
          >
            <div
              className={`flex w-full max-w-[360px] flex-col items-center gap-3.5 rounded-[32px] border-4 px-5 py-6 text-center ${surfaceBg} ${borderCol} ${shadowLg}`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <h2 className="text-xl font-black uppercase italic tracking-tight">
                  Escolher Nível
                </h2>
                <button
                  type="button"
                  onClick={fecharModalNivel}
                  aria-label="Fechar"
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[14px] border-[3px] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
                >
                  <X className="h-4 w-4" strokeWidth={3} />
                </button>
              </div>

              <p className="-mt-1.5 text-xs font-black uppercase text-[#FF0080]">
                {opAtualObj.label}
              </p>

              <div className="grid max-h-[210px] w-full grid-cols-4 gap-2 overflow-y-auto p-1">
                {Array.from({ length: maiorNivelModo }, (_, index) => {
                  const n = index + 1;
                  const atual = n === nivel;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        tocarSom('tap');
                        iniciarNivel(n, modo, pontos);
                      }}
                      className={`cursor-pointer rounded-[14px] border-[3px] py-2.5 text-base font-black italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#70E0BB] hover:text-[#1A1A1A] ${
                        atual ? 'bg-[#FFDE03] text-[#1A1A1A]' : surfaceBg
                      } ${borderCol} ${shadowSm}`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  tocarSom('tap');
                  novoJogo(modo);
                }}
                className={`w-full cursor-pointer rounded-2xl border-[3px] bg-[#FFDE03] px-5 py-3 text-sm font-black uppercase italic text-[#1A1A1A] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FF0080] hover:text-white ${borderCol} ${shadowMd}`}
              >
                Voltar do Início (Nível 1)
              </button>

              <button
                type="button"
                onClick={fecharModalNivel}
                className={`w-full cursor-pointer rounded-2xl border-[3px] px-4 py-2.5 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 ${surfaceBg} ${borderCol} ${shadowMd}`}
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* MODAL DE ESCOLHA DE OPERAÇÃO */}
        {modalModo && (
          <div
            role="dialog"
            aria-modal="true"
            className={`absolute inset-0 z-30 flex items-center justify-center p-5 backdrop-blur-sm ${overlayBg}`}
          >
            <div
              className={`flex w-full max-w-[360px] flex-col items-center gap-3.5 rounded-[32px] border-4 px-5 py-6 text-center ${surfaceBg} ${borderCol} ${shadowLg}`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <h2 className="text-xl font-black uppercase italic tracking-tight">Operação</h2>
                <button
                  type="button"
                  onClick={fecharModalModo}
                  aria-label="Fechar"
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[14px] border-[3px] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
                >
                  <X className="h-4 w-4" strokeWidth={3} />
                </button>
              </div>

              <p className="-mt-1.5 text-xs font-black uppercase text-[#FF0080]">
                Escolha o que deseja treinar
              </p>

              <div className="flex w-full flex-col gap-2">
                {OPERACOES.map((op) => {
                  const ativo = op.id === modo;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => {
                        tocarSom('tap');
                        if (op.id === modo) {
                          fecharModalModo();
                        } else {
                          novoJogo(op.id);
                        }
                      }}
                      className={`group flex w-full cursor-pointer items-center justify-between rounded-2xl border-[3px] px-3.5 py-2.5 text-sm font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#70E0BB] hover:text-[#1A1A1A] ${
                        ativo ? 'bg-[#FFDE03] text-[#1A1A1A]' : surfaceBg
                      } ${borderCol} ${shadowSm}`}
                    >
                      <span>{op.label}</span>
                      <span
                        className={`inline-flex min-w-[36px] items-center justify-center rounded-[10px] border-2 px-2 py-0.5 text-sm not-italic transition ${
                          ativo
                            ? 'border-[#1A1A1A] bg-[#1A1A1A] text-[#FFDE03]'
                            : `${surfaceBg} ${borderCol} group-hover:border-[#1A1A1A] group-hover:bg-[#1A1A1A] group-hover:text-[#FFDE03]`
                        }`}
                      >
                        {op.simbolo}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={fecharModalModo}
                className={`w-full cursor-pointer rounded-2xl border-[3px] px-4 py-2.5 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 ${surfaceBg} ${borderCol} ${shadowMd}`}
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* MODAL DE CONFIRMAÇÃO DE SAÍDA */}
        {modalSair && (
          <div
            role="dialog"
            aria-modal="true"
            className={`absolute inset-0 z-30 flex items-center justify-center p-5 backdrop-blur-sm ${overlayBg}`}
          >
            <div
              className={`flex w-full max-w-[360px] flex-col items-center gap-3.5 rounded-[32px] border-4 px-5 py-6 text-center ${surfaceBg} ${borderCol} ${shadowLg}`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <h2 className="text-xl font-black uppercase italic tracking-tight">
                  Sair do Jogo?
                </h2>
                <button
                  type="button"
                  onClick={fecharModalSair}
                  aria-label="Fechar"
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[14px] border-[3px] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#FFDE03] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowSm}`}
                >
                  <X className="h-4 w-4" strokeWidth={3} />
                </button>
              </div>

              <p className="text-sm font-bold opacity-85">
                Você está no <strong>Nível {nivel}</strong> com{' '}
                <strong>{pontos} pontos</strong>. Se sair agora, a rodada atual será encerrada.
              </p>

              <button
                type="button"
                onClick={fecharModalSair}
                className={`w-full cursor-pointer rounded-2xl border-[3px] bg-[#FFDE03] px-5 py-3 text-sm font-black uppercase italic text-[#1A1A1A] transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#70E0BB] ${borderCol} ${shadowMd}`}
              >
                Continuar Jogando
              </button>

              <div className="grid w-full grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={irParaPainel}
                  className={`cursor-pointer rounded-2xl border-[3px] px-3 py-2.5 text-xs font-black uppercase italic transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#70E0BB] hover:text-[#1A1A1A] ${surfaceBg} ${borderCol} ${shadowMd}`}
                >
                  Ir ao Painel
                </button>

                <button
                  type="button"
                  onClick={confirmarSaida}
                  className={`cursor-pointer rounded-2xl border-[3px] bg-[#FF0080] px-3 py-2.5 text-xs font-black uppercase italic text-white transition active:translate-x-0.5 active:translate-y-0.5 hover:bg-[#1A1A1A] hover:text-[#FFDE03] ${borderCol} ${shadowMd}`}
                >
                  Sair Agora
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}