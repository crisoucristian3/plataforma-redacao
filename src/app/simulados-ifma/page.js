import SimuladoEngine from '../simulados/SimuladoEngine'

export default function SimuladosIfmaPage() {
  return (
    <SimuladoEngine
      banca="IFMA"
      corBadge="#10B981"
      labelPadrao="Seletivo IFMA"
      limiteQuestoes={40}
      tituloVazio="Simulados IFMA em breve!"
      mensagemVazio="Os professores ainda estão preparando o caderno de questões do seletivo do IFMA. Volte em breve!"
    />
  )
}