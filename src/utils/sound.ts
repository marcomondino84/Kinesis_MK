let audioCtx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

function beep(freq: number, durationMs: number, delayMs = 0, gainVal = 0.14) {
  const ctx = getContext()
  if (!ctx) return
  const start = ctx.currentTime + delayMs / 1000
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, start)

  gain.gain.setValueAtTime(0.001, start)
  gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationMs / 1000)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + durationMs / 1000 + 0.02)
}

/** Reproduce avisos sonoros suaves usando Web Audio API (funciona 100% offline). */
export function playCueSound(kind: 'work' | 'rest' | 'tick' | 'finish', enabled: boolean) {
  if (!enabled) return
  try {
    if (kind === 'work') {
      beep(660, 110, 0)
      beep(880, 140, 130)
    } else if (kind === 'rest') {
      beep(440, 180, 0)
    } else if (kind === 'tick') {
      beep(540, 60, 0, 0.08)
    } else if (kind === 'finish') {
      beep(523, 120, 0)
      beep(659, 120, 130)
      beep(784, 220, 260)
    }
  } catch {
    // Silencioso si el navegador bloquea audio antes de interacción
  }
}
