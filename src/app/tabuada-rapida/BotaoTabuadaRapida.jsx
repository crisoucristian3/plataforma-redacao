'use client';

import { Zap, PlayCircle } from 'lucide-react';

/**
 * Card de entrada do jogo Tabuada Rápida no padrão exato da "Área de Jogos"
 * da plataforma Ponto e Vírgula.
 *
 * Props opcionais para personalização:
 * - href: rota do jogo (padrão: '/tabuada-rapida')
 * - badge: texto do selo no canto superior esquerdo (padrão: 'NOVO!')
 * - corTopo: cor do cabeçalho colorido (padrão: 'bg-[#FF0080]')
 * - corBotao: cor do botão de ação (padrão: 'bg-[#FF0080] text-white')
 *
 * Dica Next.js: caso queira navegação SPA sem recarregar a página,
 * troque a tag <a> por <Link> importado de 'next/link'.
 */
export default function BotaoTabuadaRapida({
  href = '/tabuada-rapida',
  badge = 'NOVO!',
  corTopo = 'bg-[#FF0080]',
  corBotao = 'bg-[#FF0080] text-white group-hover:bg-[#1A1A1A] group-hover:text-[#FFDE03]',
}) {
  return (
    <div
      onClick={() => (window.location.href = href)}
      className="bg-white border-4 border-[#1A1A1A] rounded-[30px] md:rounded-[40px] shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] md:shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] hover:-translate-y-2 hover:shadow-none transition-all cursor-pointer flex flex-col overflow-hidden group"
    >
      {/* BANNER SUPERIOR COLORIDO */}
      <div
        className={`h-48 md:h-56 ${corTopo} border-b-4 border-[#1A1A1A] relative flex items-center justify-center overflow-hidden`}
      >
        {badge && (
          <div className="absolute top-4 left-4 bg-[#FFDE03] text-[#1A1A1A] px-3 py-1 rounded-xl text-xs md:text-sm font-black uppercase border-2 border-[#1A1A1A] shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] z-10 animate-pulse">
            {badge}
          </div>
        )}

        <Zap
          size={80}
          className="text-[#FFDE03] drop-shadow-md relative z-10 group-hover:rotate-12 transition-transform md:w-[100px] md:h-[100px]"
        />
      </div>

      {/* CORPO BRANCO DO CARD */}
      <div className="p-6 md:p-8 flex flex-col flex-1">
        <h4 className="text-2xl md:text-3xl font-black uppercase leading-tight text-[#1A1A1A] mb-2 md:mb-3 italic">
          Tabuada Rápida
        </h4>

        <p className="font-bold text-[#555] text-sm md:text-base mb-6 md:mb-8 flex-1">
          Treine adição, subtração, multiplicação e divisão contra o tempo e suba de nível!
        </p>

        <button
          type="button"
          className={`w-full py-4 border-4 border-[#1A1A1A] rounded-2xl font-black uppercase text-sm md:text-lg flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] transition-colors ${corBotao}`}
        >
          <PlayCircle size={24} strokeWidth={3} /> Jogar Agora
        </button>
      </div>
    </div>
  );
}