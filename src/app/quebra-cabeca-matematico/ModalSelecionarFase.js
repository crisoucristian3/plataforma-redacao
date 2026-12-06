'use client'
import { X, Lock, CheckCircle, Play, HelpCircle } from 'lucide-react'

export default function ModalSelecionarFase({
  fases,
  faseAtual,
  faseMaxima,
  onSelecionar,
  onFechar,
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-5 w-full max-w-sm shadow-[8px_8px_0px_0px_#FFDE03] relative max-h-[85vh] flex flex-col">
        <button
          type="button"
          onClick={onFechar}
          className="absolute top-3 right-3 bg-gray-100 p-1.5 rounded-full border-2 border-[#1A1A1A] hover:bg-red-400 hover:text-white transition-colors"
        >
          <X size={18} strokeWidth={3} />
        </button>

        <h2 className="text-xl font-black uppercase italic text-[#1A1A1A] text-center mb-1">
          Escolher Fase
        </h2>
        <p className="text-xs font-bold text-gray-500 text-center mb-4">
          Selecione um quebra-cabeça para montar
        </p>

        <div className="overflow-y-auto space-y-2.5 pr-1">
          {fases.map((fase) => {
            const desbloqueada = fase.id <= faseMaxima
            const concluida = fase.id < faseMaxima
            const selecionada = fase.id === faseAtual

            return (
              <button
                key={fase.id}
                type="button"
                disabled={!desbloqueada}
                onClick={() => desbloqueada && onSelecionar(fase.id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border-[3px] border-[#1A1A1A] text-left transition-all ${
                  !desbloqueada
                    ? 'bg-gray-100 opacity-60 cursor-not-allowed'
                    : selecionada
                    ? 'bg-yellow-100 shadow-[4px_4px_0px_0px_#1A1A1A]'
                    : 'bg-white hover:bg-sky-50 shadow-[3px_3px_0px_0px_#1A1A1A] active:translate-y-0.5 cursor-pointer'
                }`}
              >
                {/* Miniatura da imagem (só revela se já concluiu) */}
                <div className="w-12 h-14 rounded-xl border-2 border-[#1A1A1A] overflow-hidden shrink-0 bg-purple-100 flex items-center justify-center">
                  {concluida ? (
                    <img
                      src={fase.imagem}
                      alt={fase.titulo}
                      className="w-full h-full object-cover"
                    />
                  ) : desbloqueada ? (
                    <HelpCircle size={22} className="text-purple-500" />
                  ) : (
                    <Lock size={20} className="text-gray-400" />
                  )}
                </div>

                {/* Informações da Fase */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black uppercase text-blue-600">
                      Fase {fase.id}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-gray-100 border border-gray-300 text-gray-600">
                      {fase.dificuldade}
                    </span>
                  </div>
                  <p className="font-black text-sm text-[#1A1A1A] truncate">
                    {fase.titulo}
                  </p>
                </div>

                {/* Ícone de Status */}
                <div className="shrink-0">
                  {!desbloqueada ? (
                    <Lock size={18} className="text-gray-400" />
                  ) : concluida ? (
                    <CheckCircle size={22} className="text-emerald-500" />
                  ) : (
                    <Play size={20} className="text-blue-500 fill-blue-500" />
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}