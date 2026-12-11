'use client';

import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Hand } from 'lucide-react';

export default function ControlesTouch() {
  // Simula apertar/soltar tecla para funcionar direto com o motor atual do jogo
  const dispararTecla = (tipo, key, code) => {
    window.dispatchEvent(
      new KeyboardEvent(tipo, { key, code, bubbles: true })
    );
  };

  const BotaoDirecao = ({ tecla, code, icon: Icon, className = '' }) => (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        dispararTecla('keydown', tecla, code);
      }}
      onPointerUp={() => dispararTecla('keyup', tecla, code)}
      onPointerLeave={() => dispararTecla('keyup', tecla, code)}
      onPointerCancel={() => dispararTecla('keyup', tecla, code)}
      className={`w-14 h-14 rounded-2xl bg-slate-900/70 active:bg-amber-400 active:text-slate-950 text-white border-2 border-white/30 backdrop-blur-md flex items-center justify-center shadow-lg touch-none select-none transition-transform active:scale-95 ${className}`}
    >
      <Icon className="w-7 h-7" />
    </button>
  );

  return (
    <div className="lg:hidden pointer-events-none fixed inset-0 z-30">
      {/* Direcional (D-Pad) no canto inferior esquerdo */}
      <div className="pointer-events-auto absolute bottom-4 left-4 grid grid-cols-3 gap-1.5">
        <div />
        <BotaoDirecao tecla="w" code="KeyW" icon={ArrowUp} />
        <div />
        <BotaoDirecao tecla="a" code="KeyA" icon={ArrowLeft} />
        <BotaoDirecao tecla="s" code="KeyS" icon={ArrowDown} />
        <BotaoDirecao tecla="d" code="KeyD" icon={ArrowRight} />
      </div>

      {/* Botão de Interagir (E) acima dos botões do canto inferior direito */}
      <div className="pointer-events-auto absolute bottom-24 right-4">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            dispararTecla('keydown', 'e', 'KeyE');
          }}
          onPointerUp={() => dispararTecla('keyup', 'e', 'KeyE')}
          onPointerCancel={() => dispararTecla('keyup', 'e', 'KeyE')}
          className="px-5 py-3.5 rounded-2xl bg-emerald-500 active:bg-emerald-400 text-slate-950 font-black text-sm border-2 border-white shadow-lg flex items-center gap-2 touch-none select-none active:scale-95"
        >
          <Hand className="w-5 h-5" />
          INTERAGIR
        </button>
      </div>
    </div>
  );
}