'use client'

import { Delete, CheckCircle } from 'lucide-react'

export default function TecladoNumerico({
  onDigitar,
  onApagar,
  onVerificar,
  desabilitado,
}) {
  const numeros = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

  return (
    <div className="w-full max-w-[360px] bg-white border-4 border-[#1A1A1A] rounded-3xl p-3 shadow-[6px_6px_0px_0px_#1A1A1A] mt-3">
      <div className="grid grid-cols-5 gap-1.5 mb-2">
        {numeros.map((num) => (
          <button
            key={num}
            type="button"
            disabled={desabilitado}
            onClick={() => onDigitar(num)}
            className="h-11 rounded-xl bg-[#F9F6F0] border-2 border-[#1A1A1A] font-black text-lg text-[#1A1A1A] shadow-[2px_2px_0px_0px_#1A1A1A] hover:bg-[#FFDE03] active:translate-y-0.5 transition flex items-center justify-center disabled:opacity-40 cursor-pointer"
          >
            {num}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={desabilitado}
          onClick={onApagar}
          className="h-11 rounded-xl bg-red-100 border-2 border-[#1A1A1A] font-black uppercase text-xs text-red-600 shadow-[2px_2px_0px_0px_#1A1A1A] hover:bg-red-200 active:translate-y-0.5 transition flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          <Delete size={16} strokeWidth={3} />
          Apagar
        </button>

        <button
          type="button"
          disabled={desabilitado}
          onClick={onVerificar}
          className="h-11 rounded-xl bg-emerald-500 border-2 border-[#1A1A1A] font-black uppercase text-xs text-white shadow-[2px_2px_0px_0px_#1A1A1A] hover:bg-emerald-600 active:translate-y-0.5 transition flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          <CheckCircle size={16} strokeWidth={3} />
          Verificar
        </button>
      </div>
    </div>
  )
}