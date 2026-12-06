'use client'

const CORES_PECAS = {
  'bg-yellow-200': '#FEF08A',
  'bg-pink-200': '#FBCFE8',
  'bg-sky-200': '#BAE6FD',
  'bg-green-200': '#BBF7D0',
  'bg-orange-200': '#FED7AA',
  'bg-purple-200': '#E9D5FF',
  'bg-amber-200': '#FDE68A',
  'bg-cyan-200': '#A5F3FC',
  'bg-lime-200': '#D9F99D',
}

// Desenha um lado da peça com encaixe simétrico (dir: 0 = reto, 1 = pino pra fora, -1 = encaixe pra dentro)
function desenharLado(x1, y1, x2, y2, dir) {
  if (dir === 0) return `L ${x2} ${y2}`

  const dx = x2 - x1
  const dy = y2 - y1
  // Vetor normal apontando para fora da peça
  const nx = dy
  const ny = -dx

  const pt = (t, h) =>
    `${(x1 + dx * t + nx * h * dir).toFixed(2)} ${(y1 + dy * t + ny * h * dir).toFixed(2)}`

  return [
    `L ${pt(0.35, 0)}`,
    `C ${pt(0.42, 0)}, ${pt(0.35, 0.21)}, ${pt(0.5, 0.21)}`,
    `C ${pt(0.65, 0.21)}, ${pt(0.58, 0)}, ${pt(0.65, 0)}`,
    `L ${x2} ${y2}`,
  ].join(' ')
}

function gerarCaminhoPeca(row, col, linhas, colunas) {
  const topo = row > 0 ? -((row - 1 + col) % 2 === 0 ? -1 : 1) : 0
  const direita = col < colunas - 1 ? ((row + col) % 2 === 0 ? 1 : -1) : 0
  const baixo = row < linhas - 1 ? ((row + col) % 2 === 0 ? -1 : 1) : 0
  const esquerda = col > 0 ? -((row + col - 1) % 2 === 0 ? 1 : -1) : 0

  return [
    'M 0 0',
    desenharLado(0, 0, 100, 0, topo),
    desenharLado(100, 0, 100, 100, direita),
    desenharLado(100, 100, 0, 100, baixo),
    desenharLado(0, 100, 0, 0, esquerda),
    'Z',
  ].join(' ')
}

function obterAlinhamentoImagem(posicaoImagem = 'center') {
  if (
    posicaoImagem.includes('100%') ||
    posicaoImagem.includes('80%') ||
    posicaoImagem.includes('75%') ||
    posicaoImagem.includes('65%') ||
    posicaoImagem.includes('bottom')
  ) {
    return 'xMidYMax slice'
  }
  if (posicaoImagem.includes('0%') || posicaoImagem.includes('top')) {
    return 'xMidYMin slice'
  }
  return 'xMidYMid slice'
}

export default function PecaQuebraCabeca({
  peca,
  index,
  colunas,
  linhas,
  imagem,
  posicaoImagem = 'center',
  revelada,
  unindo,
  onClick,
}) {
  const col = index % colunas
  const row = Math.floor(index / colunas)
  const pathD = gerarCaminhoPeca(row, col, linhas, colunas)
  const clipId = `peca-clip-${colunas}-${linhas}-${index}`
  const corFundo = CORES_PECAS[peca.cor] || '#FEF08A'
  const preserveAspectRatio = obterAlinhamentoImagem(posicaoImagem)

  return (
    <div
      className={`relative w-full aspect-square select-none transition-transform duration-200 ${
        revelada ? 'z-10' : 'z-20 hover:z-30 hover:scale-[1.04] active:scale-95'
      }`}
    >
      {/* SVG expandido em 150% para os encaixes (pinos) se conectarem nas peças vizinhas */}
      <svg
        viewBox="-25 -25 150 150"
        className="absolute overflow-visible pointer-events-none"
        style={{
          width: '150%',
          height: '150%',
          left: '-25%',
          top: '-25%',
        }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={pathD} />
          </clipPath>
        </defs>

        {revelada ? (
          <g className="animate-in fade-in duration-300">
            <image
              href={imagem}
              x={-col * 100}
              y={-row * 100}
              width={colunas * 100}
              height={linhas * 100}
              preserveAspectRatio={preserveAspectRatio}
              clipPath={`url(#${clipId})`}
            />
            {/* Linhas de recorte da peça (somem suavemente ao finalizar a fase) */}
            <path
              d={pathD}
              fill="none"
              stroke="rgba(255, 255, 255, 0.75)"
              strokeWidth="2.2"
              className={`transition-opacity duration-700 ${
                unindo ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <path
              d={pathD}
              fill="none"
              stroke="rgba(26, 26, 26, 0.35)"
              strokeWidth="1"
              className={`transition-opacity duration-700 ${
                unindo ? 'opacity-0' : 'opacity-100'
              }`}
            />
          </g>
        ) : (
          <g
            onClick={() => onClick(peca)}
            className="pointer-events-auto cursor-pointer"
          >
            {/* Sombra suave da peça */}
            <path d={pathD} fill="rgba(0,0,0,0.14)" transform="translate(2, 3)" />

            {/* Corpo colorido da peça */}
            <path
              d={pathD}
              fill={corFundo}
              stroke="#1A1A1A"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            {/* Brilho interno discreto para dar relevo de peça física */}
            <path
              d={pathD}
              fill="none"
              stroke="rgba(255, 255, 255, 0.55)"
              strokeWidth="2"
              clipPath={`url(#${clipId})`}
              transform="translate(1.5, 1.5)"
            />
          </g>
        )}
      </svg>

      {/* Conta matemática centralizada sobre a peça fechada */}
      {!revelada && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-1">
          <span
            className={`font-black text-[#1A1A1A] leading-tight text-center ${
              colunas >= 3 ? 'text-xs sm:text-sm' : 'text-base sm:text-lg'
            }`}
          >
            {peca.operacao}
          </span>
          <span className="mt-1 px-1.5 py-0.5 bg-white border-2 border-[#1A1A1A] rounded-md text-[10px] font-black text-gray-600 shadow-[1px_1px_0px_0px_#1A1A1A]">
            = ?
          </span>
        </div>
      )}
    </div>
  )
}