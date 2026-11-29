let ctx: AudioContext | null = null
let enabled = true
export const setSfx = (on: boolean) => (enabled = on)

function ac(): AudioContext | null {
  if (!enabled) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const c = ac()
  if (!c) return
  const t = c.currentTime + start
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

export const sfx = {
  tap: () => tone(520, 0, 0.06, 'triangle', 0.08),
  correct: () => {
    tone(784, 0, 0.12)
    tone(1047, 0.1, 0.25)
  },
  wrong: () => {
    tone(220, 0, 0.18, 'square', 0.07)
    tone(180, 0.12, 0.25, 'square', 0.07)
  },
  combo: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.06, 0.12, 'triangle', 0.1)),
  complete: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.14)),
  pop: () => tone(880, 0, 0.08, 'sine', 0.12),
  coin: () => {
    tone(988, 0, 0.08, 'square', 0.06)
    tone(1319, 0.07, 0.2, 'square', 0.06)
  },
}
