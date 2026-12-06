'use client'

import { X, CheckCircle } from 'lucide-react'

export default function ModalSelecionarFase({
  aberto,
  onFechar,
  fases,
  faseAtualIndex,
  fasesConcluidas,
  onSelecionar,
}) {
  if (!aberto) return null

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white border-4 border-[#1A1A1A] rounded-[30px] p-5 w-full max-w-xs shadow-[8px_8px_0px_0px_#FFDE03] relative">
        <button
          type="button"
          onClick={onFechar}
          className="absolute top-3 right-3 bg-gray-100 p-1.5 rounded-full border-2 border-[#1A1A1A] hover:bg-red-400 hover:text-white cursor-pointer"
        >
          <X size={16} strokeWidth={3} />
        </button>

        <h2 className="text-xl font-black uppercase italic text-[#1A1A1A] mb-1">
          Escolher Operação
        </h2>
        <p className="text-xs font-bold text-gray-500 mb-4">
          Selecione qual cruzadinha você quer resolver:
        </p>

        <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
          {fases.map((fase, idx) => {
            const concluida = fasesConcluidas.includes(fase.id)
            const atual = idx === faseAtualIndex

            return (
              <button
                key={fase.id}
                type="button"
                onClick={() => {
                  onSelecionar(idx)
                  onFechar()
                }}
                className={`w-full p-3 rounded-2xl border-3 border-[#1A1A1A] text-left transition flex items-center justify-between shadow-[3px_3px_0px_0px_#1A1A1A] active:translate-y-0.5 cursor-pointer ${
                  atual
                    ? 'bg-[#FFDE03]'
                    : 'bg-[#F9F6F0] hover:bg-yellow-100'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-white border-2 border-[#1A1A1A] text-[#1A1A1A]">
                      {fase.operacao} ({fase.simbolo})
                    </span>
                    <span className="text-[10px] font-bold text-gray-600 uppercase">
                      {fase.dificuldade}
                    </span>
                  </div>
                  <p className="font-black text-sm text-[#1A1A1A]">
                    {fase.titulo}
                  </p>
                </div>

                {concluida && (
                  <CheckCircle
                    size={22}
                    className="text-emerald-600 shrink-0"
                    strokeWidth={3}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}