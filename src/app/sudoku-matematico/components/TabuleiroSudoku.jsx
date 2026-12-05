'use client'

export default function TabuleiroSudoku({
  fase,
  gradeAluno,
  celulaSelecionada,
  onSelecionarCelula,
  errosVisiveis,
}) {
  const { tamanho, blocoLinhas, blocoColunas, inicial } = fase

  const tamanhoFonte =
    tamanho === 4
      ? 'text-xl sm:text-2xl'
      : tamanho === 6
      ? 'text-base sm:text-lg'
      : 'text-xs sm:text-sm'

  const tamanhoFonteOperacao =
    tamanho === 4
      ? 'text-sm sm:text-base'
      : tamanho === 6
      ? 'text-xs'
      : 'text-[9px] sm:text-[10px]'

  return (
    <div
      className="w-full aspect-square bg-[#1A1A1A] border-4 border-[#1A1A1A] rounded-2xl overflow-hidden shadow-[6px_6px_0px_0px_#1A1A1A] grid"
      style={{
        gridTemplateColumns: `repeat(${tamanho}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${tamanho}, minmax(0, 1fr))`,
      }}
    >
      {gradeAluno.map((linha, r) =>
        linha.map((valorAluno, c) => {
          const pistaFixa = inicial[r][c]
          const isFixa = pistaFixa !== null
          const isOperacao = isFixa && pistaFixa.length > 1
          const isSelecionada =
            celulaSelecionada?.r === r && celulaSelecionada?.c === c
          const temErro = errosVisiveis.has(`${r}-${c}`)

          // Bordas grossas para separar os blocos (2x2, 2x3 ou 3x3)
          const bordaDireita =
            (c + 1) % blocoColunas === 0 && c !== tamanho - 1
              ? 'border-r-[3px] border-r-[#1A1A1A]'
              : 'border-r border-r-gray-300'
          const bordaInferior =
            (r + 1) % blocoLinhas === 0 && r !== tamanho - 1
              ? 'border-b-[3px] border-b-[#1A1A1A]'
              : 'border-b border-b-gray-300'

          let bgCelula = 'bg-white hover:bg-blue-50'
          if (isFixa) bgCelula = 'bg-[#F3F0FF]'
          if (isSelecionada) bgCelula = 'bg-[#FFDE03]'
          if (temErro && !isFixa) bgCelula = 'bg-red-200 animate-pulse'

          return (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => !isFixa && onSelecionarCelula({ r, c })}
              disabled={isFixa}
              className={`relative flex items-center justify-center font-black transition-colors select-none touch-manipulation ${bordaDireita} ${bordaInferior} ${bgCelula} ${
                isFixa ? 'cursor-default text-[#1E1B4B]' : 'cursor-pointer text-[#2563EB]'
              }`}
            >
              <span className={isOperacao ? tamanhoFonteOperacao : tamanhoFonte}>
                {isFixa ? pistaFixa : valorAluno || ''}
              </span>
            </button>
          )
        })
      )}
    </div>
  )
}