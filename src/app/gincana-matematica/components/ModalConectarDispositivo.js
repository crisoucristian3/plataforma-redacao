'use client'

import { useState } from 'react'
import { X, Copy, Check, Tv, Smartphone } from 'lucide-react'

const URL_PRODUCAO = 'https://plataforma-redacao.vercel.app'

export default function ModalConectarDispositivo({ aberto, aoFechar, gincanaId }) {
  const [destino, setDestino] = useState('telao') // telao | controle
  const [copiado, setCopiado] = useState(false)

  if (!aberto) return null

  // Usa o domínio atual se já estiver online; se estiver em localhost, usa direto o link da Vercel
  const baseUrl =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
      ? window.location.origin
      : URL_PRODUCAO

  const linkFinal = `${baseUrl}/gincana-matematica/${gincanaId}/${destino}`
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&data=${encodeURIComponent(linkFinal)}`

  function copiar() {
    navigator.clipboard.writeText(linkFinal)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/15 text-white rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h2 className="text-lg font-black">Conectar Outro Dispositivo</h2>
          <button onClick={aoFechar} className="p-1.5 rounded-xl hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Escolher se o outro dispositivo será o Telão ou o Controle */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setDestino('telao')}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold border transition ${
              destino === 'telao'
                ? 'bg-indigo-600 border-indigo-400 text-white'
                : 'bg-white/5 border-white/10 text-indigo-200'
            }`}
          >
            <Tv className="w-4 h-4" /> Abrir Telão (PC/TV)
          </button>
          <button
            onClick={() => setDestino('controle')}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold border transition ${
              destino === 'controle'
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-white/5 border-white/10 text-indigo-200'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Controle (Celular)
          </button>
        </div>

        {/* QR Code grande com margem branca para leitura rápida */}
        <div className="flex flex-col items-center bg-white rounded-2xl p-5">
          <img
            src={qrCodeUrl}
            alt="QR Code da Gincana"
            className="w-56 h-56"
          />
          <p className="text-xs text-slate-700 font-bold mt-3 text-center">
            {destino === 'telao'
              ? 'Escaneie para abrir o Telão da Competição'
              : 'Escaneie no celular do professor para controlar o jogo'}
          </p>
        </div>

        {/* Link pronto para copiar/enviar no WhatsApp */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={linkFinal}
            className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-xs font-mono text-indigo-200"
          />
          <button
            onClick={copiar}
            className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black px-4 py-2.5 rounded-xl text-xs transition shrink-0"
          >
            {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiado ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
      </div>
    </div>
  )
}