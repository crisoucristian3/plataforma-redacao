export const CORES_EQUIPES = [
  { id: 'azul', nome: 'Azul', bg: 'bg-blue-600', bgClaro: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-700', hex: '#2563EB' },
  { id: 'vermelho', nome: 'Vermelha', bg: 'bg-red-600', bgClaro: 'bg-red-50', border: 'border-red-500', text: 'text-red-700', hex: '#DC2626' },
  { id: 'verde', nome: 'Verde', bg: 'bg-emerald-600', bgClaro: 'bg-emerald-50', border: 'border-emerald-500', text: 'text-emerald-700', hex: '#059669' },
  { id: 'amarelo', nome: 'Amarela', bg: 'bg-amber-500', bgClaro: 'bg-amber-50', border: 'border-amber-500', text: 'text-amber-700', hex: '#D97706' },
  { id: 'roxo', nome: 'Roxa', bg: 'bg-purple-600', bgClaro: 'bg-purple-50', border: 'border-purple-500', text: 'text-purple-700', hex: '#7C3AED' },
  { id: 'laranja', nome: 'Laranja', bg: 'bg-orange-500', bgClaro: 'bg-orange-50', border: 'border-orange-500', text: 'text-orange-700', hex: '#EA580C' },
]

export const CATEGORIAS_GINCANA = [
  { id: 'operacoes', nome: 'Operações Matemáticas', emoji: '➕', descricao: 'Adição, subtração, multiplicação, divisão e expressões' },
  { id: 'tabuada', nome: 'Tabuada', emoji: '✖️', descricao: 'Tabuada de 1 a 10 e desafios de velocidade' },
  { id: 'logica', nome: 'Raciocínio Lógico', emoji: '🧠', descricao: 'Sequências numéricas, padrões e enigmas' },
  { id: 'financeira', nome: 'Matemática Financeira', emoji: '💰', descricao: 'Cédulas, moedas, troco, compras e descontos' },
  { id: 'geometria', nome: 'Geometria', emoji: '📐', descricao: 'Figuras geométricas, perímetro, área e formas' },
  { id: 'cotidiano', nome: 'Desafios do Cotidiano', emoji: '🌍', descricao: 'Idade, distância, tempo, medidas e problemas reais' },
]

export const NIVEIS_DIFICULDADE = [
  { nivel: 1, nome: 'Aquecimento', pontosPadrao: 10, cor: 'bg-emerald-500', tempoPadrao: 30 },
  { nivel: 2, nome: 'Conhecimento', pontosPadrao: 20, cor: 'bg-sky-500', tempoPadrao: 35 },
  { nivel: 3, nome: 'Raciocínio', pontosPadrao: 30, cor: 'bg-amber-500', tempoPadrao: 45 },
  { nivel: 4, nome: 'Desafio', pontosPadrao: 40, cor: 'bg-orange-600', tempoPadrao: 60 },
  { nivel: 5, nome: 'Grande Final', pontosPadrao: 50, cor: 'bg-rose-600', tempoPadrao: 75 },
]

export const MODALIDADES_GINCANA = [
  { id: 'relampago', nome: 'Rodada Relâmpago', tempo: 25, descricao: 'Responda antes que o cronómetro zere!' },
  { id: 'tabuada', nome: 'Desafio da Tabuada', tempo: 15, descricao: 'Multiplicação e divisão em alta velocidade.' },
  { id: 'rapido', nome: 'Quem Pensa Mais Rápido?', tempo: 40, descricao: 'Vence a equipa que acertar primeiro!' },
  { id: 'troco', nome: 'Desafio do Troco', tempo: 45, descricao: 'Calcule o troco correto com cédulas e moedas.' },
  { id: 'passa_repassa', nome: 'Passa ou Repassa', tempo: 30, descricao: 'Responda ou passe a pergunta para a equipa adversária!' },
  { id: 'visual', nome: 'Desafio Visual', tempo: 40, descricao: 'Observe a figura ou sequência e resolva.' },
  { id: 'ouro', nome: 'Pergunta de Ouro', tempo: 60, descricao: 'Vale 100 pontos e pode virar o jogo!' },
]

export const ANOS_ESCOLARES = [
  'Nível Básico (3º e 4º ano)',
  '5º ano',
  '6º ano',
  '7º ano',
  '8º ano',
  '9º ano',
  'Misto (5º ao 9º ano)',
]

export function obterEstiloCor(corId) {
  return CORES_EQUIPES.find((c) => c.id === corId) || CORES_EQUIPES[0]
}