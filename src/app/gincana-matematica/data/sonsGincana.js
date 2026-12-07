// Efeitos sonoros ricos via Web Audio API para a Gincana Matemática

let audioCtx = null
let noiseBufferCache = null

function obterContextoAudio() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null

  if (!audioCtx) {
    audioCtx = new AudioContextClass()
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }

  return audioCtx
}

function obterBufferRuido(ctx) {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache
  }
  const tamanho = ctx.sampleRate * 2.5
  const buffer = ctx.createBuffer(1, tamanho, ctx.sampleRate)
  const dados = buffer.getChannelData(0)
  for (let i = 0; i < tamanho; i++) {
    dados[i] = Math.random() * 2 - 1
  }
  noiseBufferCache = buffer
  return buffer
}

function tocarTom(freq, duracao, tipo = 'triangle', atraso = 0, volume = 0.14, freqFim = null) {
  const ctx = obterContextoAudio()
  if (!ctx) return

  const inicio = ctx.currentTime + atraso
  const osc = ctx.createOscillator()
  const ganho = ctx.createGain()

  osc.type = tipo
  osc.frequency.setValueAtTime(freq, inicio)
  if (freqFim) {
    osc.frequency.exponentialRampToValueAtTime(freqFim, inicio + duracao)
  }

  ganho.gain.setValueAtTime(0.0001, inicio)
  ganho.gain.linearRampToValueAtTime(volume, inicio + 0.015)
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao)

  osc.connect(ganho)
  ganho.connect(ctx.destination)

  osc.start(inicio)
  osc.stop(inicio + duracao + 0.03)
}

function batidaTambor(atraso, intensidade = 1) {
  const ctx = obterContextoAudio()
  if (!ctx) return

  const inicio = ctx.currentTime + atraso
  const duracao = 0.075

  // Pele grave do tambor
  const grave = ctx.createOscillator()
  const ganhoGrave = ctx.createGain()
  grave.type = 'sine'
  grave.frequency.setValueAtTime(145, inicio)
  grave.frequency.exponentialRampToValueAtTime(62, inicio + duracao)

  ganhoGrave.gain.setValueAtTime(0.0001, inicio)
  ganhoGrave.gain.linearRampToValueAtTime(0.18 * intensidade, inicio + 0.008)
  ganhoGrave.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao)

  grave.connect(ganhoGrave)
  ganhoGrave.connect(ctx.destination)
  grave.start(inicio)
  grave.stop(inicio + duracao + 0.02)

  // Esteira / estalo do rufar
  const ruido = ctx.createBufferSource()
  ruido.buffer = obterBufferRuido(ctx)

  const filtro = ctx.createBiquadFilter()
  filtro.type = 'bandpass'
  filtro.frequency.setValueAtTime(1100, inicio)
  filtro.Q.setValueAtTime(1.4, inicio)

  const ganhoRuido = ctx.createGain()
  ganhoRuido.gain.setValueAtTime(0.0001, inicio)
  ganhoRuido.gain.linearRampToValueAtTime(0.14 * intensidade, inicio + 0.006)
  ganhoRuido.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao)

  ruido.connect(filtro)
  filtro.connect(ganhoRuido)
  ganhoRuido.connect(ctx.destination)
  ruido.start(inicio)
  ruido.stop(inicio + duracao + 0.02)
}

export const sonsGincana = {
  novaRodada(mutado = false) {
    if (mutado) return
    tocarTom(523.25, 0.11, 'triangle', 0, 0.12)
    tocarTom(659.25, 0.16, 'triangle', 0.09, 0.13)
  },

  acerto(mutado = false) {
    if (mutado) return
    tocarTom(523.25, 0.12, 'triangle', 0, 0.15)
    tocarTom(659.25, 0.12, 'triangle', 0.09, 0.15)
    tocarTom(783.99, 0.25, 'triangle', 0.18, 0.17)
    tocarTom(1046.5, 0.28, 'sine', 0.24, 0.08)
  },

  erro(mutado = false) {
    if (mutado) return
    tocarTom(246.94, 0.18, 'sawtooth', 0, 0.09, 220)
    tocarTom(174.61, 0.28, 'sawtooth', 0.14, 0.09, 146.83)
  },

  tick(mutado = false) {
    if (mutado) return
    tocarTom(880, 0.055, 'sine', 0, 0.07)
  },

  // Rufar de tambores para o momento de suspense antes do campeão
  rufosTambores(mutado = false) {
    if (mutado || typeof window === 'undefined') return

    try {
      const audio = new Audio('/rufos-tambores.mp3')
      audio.volume = 0.85
      audio.play().catch((err) => {
        console.warn('Falha ao tocar rufosTambores:', err)
      })
    } catch (err) {
      console.warn('Erro ao criar áudio rufosTambores:', err)
    }
  },
  // Fanfarra de vitória ao anunciar o campeão
  vitoria(mutado = false) {
    if (mutado) return
    // Entrada marcante
    tocarTom(523.25, 0.14, 'triangle', 0, 0.15)
    tocarTom(659.25, 0.14, 'triangle', 0.12, 0.15)
    tocarTom(783.99, 0.14, 'triangle', 0.24, 0.16)

    // Acorde de celebração (C5 + E5 + G5 + C6)
    tocarTom(1046.5, 0.55, 'triangle', 0.38, 0.18)
    tocarTom(659.25, 0.52, 'sine', 0.38, 0.11)
    tocarTom(783.99, 0.52, 'sine', 0.38, 0.11)

    // Brilho final ascendente
    tocarTom(1318.51, 0.45, 'sine', 0.56, 0.09)
  },
}