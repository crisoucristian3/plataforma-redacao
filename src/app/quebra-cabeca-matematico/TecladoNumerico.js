'use client'
import { Delete } from 'lucide-react'

export default function TecladoNumerico({ onDigito, onApagar, onLimpar }) {
  const numeros = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

  return (
    <div className="grid grid-cols-3 gap-2 mb-4 select-none">
      {numeros.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onDigito(num)}
          className="h-12 bg-white border-[3px] border-[#1A1A1A] rounded-xl font-black text-xl text-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] hover:bg-yellow-100 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
        >
          {num}
        </button>
      ))}

      {/* Botão Limpar tudo */}
      <button
        type="button"
        onClick={onLimpar}
        className="h-12 bg-red-100 border-[3px] border-[#1A1A1A] rounded-xl font-black text-sm uppercase text-red-600 shadow-[3px_3px_0px_0px_#1A1A1A] hover:bg-red-200 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
      >
        Limpar
      </button>

      {/* Botão 0 */}
      <button
        type="button"
        onClick={() => onDigito('0')}
        className="h-12 bg-white border-[3px] border-[#1A1A1A] rounded-xl font-black text-xl text-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] hover:bg-yellow-100 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
      >
        0
      </button>

      {/* Botão Apagar último dígito */}
      <button
        type="button"
        onClick={onApagar}
        aria-label="Apagar"
        className="h-12 bg-amber-100 border-[3px] border-[#1A1A1A] rounded-xl flex items-center justify-center text-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] hover:bg-amber-200 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
      >
        <Delete size={22} strokeWidth={2.5} />
      </button>
    </div>
  )
}