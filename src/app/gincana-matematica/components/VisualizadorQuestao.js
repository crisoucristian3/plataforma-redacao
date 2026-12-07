'use client'

export default function VisualizadorQuestao({ dadosVisuais }) {
  if (!dadosVisuais) return null

  // 1. DESAFIO DO TROCO (Cédulas Brasileiras)
  if (dadosVisuais.tipo === 'troco') {
    const coresCedula = {
      2: '#3b82f6',
      5: '#a855f7',
      10: '#ef4444',
      20: '#eab308',
      50: '#d97706',
      100: '#06b6d4',
      200: '#64748b',
    }

    return (
      <div className="my-6 flex flex-wrap items-center justify-center gap-6 bg-black/25 border border-white/15 rounded-3xl p-6">
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-indigo-200 font-bold mb-1">
            Valor da Compra
          </p>
          <div className="text-3xl md:text-4xl font-black text-amber-300 bg-white/10 px-6 py-3 rounded-2xl border border-amber-400/40">
            R$ {Number(dadosVisuais.valorCompra).toFixed(2).replace('.', ',')}
          </div>
        </div>

        <div className="text-2xl font-black text-white/50">➜</div>

        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-indigo-200 font-bold mb-2">
            Pago com
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {(dadosVisuais.cedulasPagas || []).map((valor, idx) => (
              <div
                key={idx}
                style={{ backgroundColor: coresCedula[valor] || '#10b981' }}
                className="w-36 h-20 rounded-xl border-2 border-white/60 shadow-lg flex flex-col items-center justify-center text-white relative overflow-hidden"
              >
                <span className="text-[10px] uppercase tracking-widest opacity-90 font-bold">
                  Reais
                </span>
                <span className="text-3xl font-black drop-shadow">
                  R$ {valor}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // 2. DESAFIO VISUAL (Geometria em SVG)
  if (dadosVisuais.tipo === 'geometria') {
    return (
      <div className="my-6 flex items-center justify-center bg-black/25 border border-white/15 rounded-3xl p-6">
        {dadosVisuais.forma === 'quadrado' && (
          <svg width="220" height="190" viewBox="0 0 220 190">
            <rect
              x="50"
              y="30"
              width="120"
              height="120"
              fill="rgba(56, 189, 248, 0.25)"
              stroke="#38bdf8"
              strokeWidth="4"
              rx="6"
            />
            <text x="110" y="20" fill="#fde047" fontSize="18" fontWeight="bold" textAnchor="middle">
              {dadosVisuais.lado}
            </text>
            <text x="182" y="96" fill="#fde047" fontSize="18" fontWeight="bold" textAnchor="start">
              {dadosVisuais.lado}
            </text>
          </svg>
        )}

        {dadosVisuais.forma === 'retangulo' && (
          <svg width="280" height="180" viewBox="0 0 280 180">
            <rect
              x="30"
              y="35"
              width="190"
              height="105"
              fill="rgba(52, 211, 153, 0.25)"
              stroke="#34d399"
              strokeWidth="4"
              rx="6"
            />
            <text x="125" y="24" fill="#fde047" fontSize="18" fontWeight="bold" textAnchor="middle">
              {dadosVisuais.base}
            </text>
            <text x="232" y="94" fill="#fde047" fontSize="18" fontWeight="bold" textAnchor="start">
              {dadosVisuais.altura}
            </text>
          </svg>
        )}

        {dadosVisuais.forma === 'triangulo' && (
          <svg width="240" height="190" viewBox="0 0 240 190">
            <polygon
              points="120,20 35,155 205,155"
              fill="rgba(251, 146, 60, 0.25)"
              stroke="#fb923c"
              strokeWidth="4"
            />
            <text x="120" y="178" fill="#fde047" fontSize="18" fontWeight="bold" textAnchor="middle">
              {dadosVisuais.lado}
            </text>
            <text x="62" y="88" fill="#fde047" fontSize="16" fontWeight="bold" textAnchor="end">
              {dadosVisuais.lado}
            </text>
            <text x="178" y="88" fill="#fde047" fontSize="16" fontWeight="bold" textAnchor="start">
              {dadosVisuais.lado}
            </text>
          </svg>
        )}
      </div>
    )
  }

  return null
}