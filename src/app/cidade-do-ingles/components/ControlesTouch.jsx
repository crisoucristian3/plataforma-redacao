'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Hand,
  Maximize,
  Minimize,
} from 'lucide-react';

export default function ControlesTouch() {
  // Guarda quais dedos (pointerId) estão segurando qual tecla
  const ativosRef = useRef(new Map());
  const [emTelaCheia, setEmTelaCheia] = useState(false);

  const dispararTecla = (tipo, key, code) => {
    window.dispatchEvent(
      new KeyboardEvent(tipo, { key, code, bubbles: true })
    );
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

  // Garante que nenhuma tecla fique travada se o usuário trocar de aba ou minimizar
  useEffect(() => {
    const aoMudarTelaCheia = () => {
      setEmTelaCheia(
        Boolean(document.fullscreenElement || document.webkitFullscreenElement)
      );
    };

    window.addEventListener('blur', soltarTudo);
    document.addEventListener('visibilitychange', soltarTudo);
    document.addEventListener('fullscreenchange', aoMudarTelaCheia);
    document.addEventListener('webkitfullscreenchange', aoMudarTelaCheia);

    return () => {
      soltarTudo();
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
      // Alguns navegadores (como iOS Safari) restringem a API de tela cheia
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
    const info = ativosRef.current.get(e.pointerId);
    if (!info) return;

    ativosRef.current.delete(e.pointerId);

    // Só envia keyup se nenhum outro dedo estiver segurando a mesma tecla
    const aindaPressionada = Array.from(ativosRef.current.values()).some(
      (item) => item.code === info.code
    );
    if (!aindaPressionada) {
      dispararTecla('keyup', info.key, info.code);
    }

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  const BotaoDirecao = ({ tecla, code, icon: Icon }) => (
    <button
      type="button"
      onPointerDown={(e) => iniciarToque(e, tecla, code)}
      onPointerUp={finalizarToque}
      onPointerCancel={finalizarToque}
      onLostPointerCapture={finalizarToque}
      onContextMenu={(e) => e.preventDefault()}
      className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-900/70 active:bg-amber-400 active:text-slate-950 text-white border-2 border-white/30 backdrop-blur-md flex items-center justify-center shadow-lg touch-none select-none active:scale-95"
    >
      <Icon className="w-5 h-5 sm:w-6 sm:h-6 pointer-events-none" />
    </button>
  );

  return (
    <div className="lg:hidden pointer-events-none fixed inset-0 z-30">
      {/* Botão de Tela Cheia (só aparece no celular e tablet) */}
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
        <BotaoDirecao tecla="w" code="KeyW" icon={ArrowUp} />
        <div />
        <BotaoDirecao tecla="a" code="KeyA" icon={ArrowLeft} />
        <BotaoDirecao tecla="s" code="KeyS" icon={ArrowDown} />
        <BotaoDirecao tecla="d" code="KeyD" icon={ArrowRight} />
      </div>

  
    </div>
  );
}