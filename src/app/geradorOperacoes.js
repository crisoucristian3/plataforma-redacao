/* =========================================================
   CONFIGURAÇÕES E GERADOR DAS 4 OPERAÇÕES — TABUADA RÁPIDA
   ========================================================= */
export const TOTAL_QUESTOES = 10;
const STORAGE_KEY = 'pv_tabuada_progresso_v1';

export const OPERACOES = [
  { id: 'adicao', label: 'Adição', curto: 'Adição', simbolo: '+' },
  { id: 'subtracao', label: 'Subtração', curto: 'Subtração', simbolo: '−' },
  { id: 'multiplicacao', label: 'Multiplicação', curto: 'Multiplicação', simbolo: '×' },
  { id: 'divisao', label: 'Divisão', curto: 'Divisão', simbolo: '÷' },
  { id: 'misto', label: 'Misto (4 Operações)', curto: 'Misto', simbolo: '±×÷' },
];

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Calcula o tempo máximo (em segundos) por questão conforme o nível.
 * Reduz gradualmente até o piso de 6 segundos.
 */
export function calcularTempoMaximo(nivelAtual) {
  return Math.max(6, 13 - nivelAtual * 2);
}

/**
 * Gera uma questão matemática balanceada para o modo e nível informados.
 * Garante subtrações >= 0 e divisões 100% exatas.
 */
export function gerarQuestao(modo, nivelAtual) {
  let tipo = modo;

  if (modo === 'misto') {
    const lista = ['adicao', 'subtracao', 'multiplicacao', 'divisao'];
    tipo = lista[rnd(0, lista.length - 1)];
  }

  let a, b, resp, simbolo;

  switch (tipo) {
    case 'adicao': {
      const max = Math.min(10 + nivelAtual * 8, 99);
      a = rnd(1, max);
      b = rnd(1, max);
      resp = a + b;
      simbolo = '+';
      break;
    }

    case 'subtracao': {
      const max = Math.min(12 + nivelAtual * 8, 99);
      const n1 = rnd(2, max);
      const n2 = rnd(1, n1); // Garante resultado >= 0
      a = n1;
      b = n2;
      resp = a - b;
      simbolo = '−';
      break;
    }

    case 'divisao': {
      const maxDivisor = Math.min(4 + nivelAtual * 2, 12);
      b = rnd(1, maxDivisor);
      resp = rnd(1, 10);
      a = b * resp; // Garante divisão 100% exata
      simbolo = '÷';
      break;
    }

    case 'multiplicacao':
    default: {
      const maxA = Math.min(4 + nivelAtual * 3, 12);
      a = rnd(1, maxA);
      b = rnd(1, 10);
      resp = a * b;
      simbolo = '×';
      break;
    }
  }

  return { a, b, resp, simbolo, tipo };
}

/* =========================================================
   PERSISTÊNCIA DE NÍVEIS DESBLOQUEADOS (LOCALSTORAGE)
   ========================================================= */
function carregarProgresso() {
  if (typeof window === 'undefined') return {};
  try {
    const salvo = window.localStorage.getItem(STORAGE_KEY);
    return salvo ? JSON.parse(salvo) : {};
  } catch {
    return {};
  }
}

export function obterMaiorNivel(modo) {
  const prog = carregarProgresso();
  return Math.max(1, Number(prog[modo]) || 1);
}

export function desbloquearNivel(modo, novoNivel) {
  if (typeof window === 'undefined') return;
  const prog = carregarProgresso();
  const atual = Math.max(1, Number(prog[modo]) || 1);
  if (novoNivel > atual) {
    prog[modo] = novoNivel;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch {
      // Ignora erro de cota/privacidade no navegador
    }
  }
}