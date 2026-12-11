'use client';

import { memo, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Maximize,
  Minimize,
} from 'lucide-react';

function BotaoDirecao({ tecla, code, icon: Icon, onIniciar, onFinalizar }) {
  return (
    <button
      type="button"
      onPointerDown={(e) => onIniciar(e, tecla, code)}
      onPointerUp={onFinalizar}
      onPointerCancel={onFinalizar}
      onLostPointerCapture={onFinalizar}
      onContextMenu={(e) => e.preventDefault()}
      className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-900/70 active:bg-amber-400 active:text-slate-950 text-white border-2 border-white/30 backdrop-blur-md flex items-center justify-center shadow-lg touch-none select-none active:scale-95"
    >
      <Icon className="w-5 h-5 sm:w-6 sm:h-6 pointer-events-none" />
    </button>
  );
}

const ControlesTouch = memo(function ControlesTouch() {
  const ativosRef = useRef(new Map());
  const [emTelaCheia, setEmTelaCheia] = useState(false);

  const dispararTecla = (tipo, key, code) => {
    window.dispatchEvent(
      new KeyboardEvent(tipo, { key, code, bubbles: true })
    );
  };

  const soltarPorId = (pointerId) => {
    const info = ativosRef.current.get(pointerId);
    if (!info) return;

    ativosRef.current.delete(pointerId);

    const aindaPressionada = Array.from(ativosRef.current.values()).some(
      (item) => item.code === info.code
    );
    if (!aindaPressionada) {
      dispararTecla('keyup', info.key, info.code);
    }
  };

  const soltarTudo = () => {
    const codigosUnicos = new Map();
    ativosRef.current.forEach((info) => {
      codigosUnicos.set(info.code, info.key);
    });
    ativosRef.current.clear();
    codigosUnicos.forEach((key, code) => {
      dispararTecla('keyup', key, code);
    });
  };

  useEffect(() => {
    const aoSoltarGlobal = (e) => soltarPorId(e.pointerId);
    const aoMudarTelaCheia = () => {
      setEmTelaCheia(
        Boolean(document.fullscreenElement || document.webkitFullscreenElement)
      );
    };

    window.addEventListener('pointerup', aoSoltarGlobal);
    window.addEventListener('pointercancel', aoSoltarGlobal);
    window.addEventListener('blur', soltarTudo);
    document.addEventListener('visibilitychange', soltarTudo);
    document.addEventListener('fullscreenchange', aoMudarTelaCheia);
    document.addEventListener('webkitfullscreenchange', aoMudarTelaCheia);

    return () => {
      soltarTudo();
      window.removeEventListener('pointerup', aoSoltarGlobal);
      window.removeEventListener('pointercancel', aoSoltarGlobal);
      window.removeEventListener('blur', soltarTudo);
      document.removeEventListener('visibilitychange', soltarTudo);
      document.removeEventListener('fullscreenchange', aoMudarTelaCheia);
      document.removeEventListener('webkitfullscreenchange', aoMudarTelaCheia);
    };
  }, []);

  const alternarTelaCheia = async () => {
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    } catch {
      // Alguns navegadores móveis restringem fullscreen
    }
  };

  const iniciarToque = (e, key, code) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    if (!ativosRef.current.has(e.pointerId)) {
      ativosRef.current.set(e.pointerId, { key, code });
      dispararTecla('keydown', key, code);
    }
  };

  const finalizarToque = (e) => {
    e.preventDefault();
    soltarPorId(e.pointerId);
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  return (
    <div className="lg:hidden pointer-events-none fixed inset-0 z-30">
      {/* Botão de Tela Cheia (só celular e tablet) */}
      <div className="pointer-events-auto absolute top-2.5 right-28 sm:right-32">
        <button
          type="button"
          onClick={alternarTelaCheia}
          aria-label={emTelaCheia ? 'Sair da tela cheia' : 'Tela cheia'}
          className="px-2.5 py-2 rounded-xl bg-slate-900/75 text-white border border-white/30 backdrop-blur-md shadow-md flex items-center gap-1.5 text-xs font-bold active:scale-95 touch-none select-none"
        >
          {emTelaCheia ? (
            <>
              <Minimize className="w-4 h-4" />
              <span>Sair</span>
            </>
          ) : (
            <>
              <Maximize className="w-4 h-4" />
              <span>Tela cheia</span>
            </>
          )}
        </button>
      </div>

      {/* Direcional compacto no canto inferior esquerdo */}
      <div className="pointer-events-auto absolute bottom-3 left-3 grid grid-cols-3 gap-1">
        <div />
        <BotaoDirecao tecla="w" code="KeyW" icon={ArrowUp} onIniciar={iniciarToque} onFinalizar={finalizarToque} />
        <div />
        <BotaoDirecao tecla="a" code="KeyA" icon={ArrowLeft} onIniciar={iniciarToque} onFinalizar={finalizarToque} />
        <BotaoDirecao tecla="s" code="KeyS" icon={ArrowDown} onIniciar={iniciarToque} onFinalizar={finalizarToque} />
        <BotaoDirecao tecla="d" code="KeyD" icon={ArrowRight} onIniciar={iniciarToque} onFinalizar={finalizarToque} />
      </div>
    </div>
  );
});

export default ControlesTouch;