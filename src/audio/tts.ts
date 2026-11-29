let voice: SpeechSynthesisVoice | null = null
let rate = 1
const PREFERRED = ['Google français', 'Amélie', 'Audrey', 'Thomas', 'Marie', 'Denise', 'Julie', 'Hortense']

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

function pickVoice() {
  if (!ttsSupported()) return
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'))
  const frFR = voices.filter((v) => v.lang.toLowerCase() === 'fr-fr' || v.lang.toLowerCase() === 'fr_fr')
  const pool = frFR.length ? frFR : voices
  voice = PREFERRED.map((n) => pool.find((v) => v.name.includes(n))).find(Boolean) ?? pool.find((v) => v.localService) ?? pool[0] ?? null
}

if (ttsSupported()) {
  pickVoice()
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice)
}

export const hasFrenchVoice = () => !!voice
export const setRate = (r: number) => (rate = r)

let token = 0
let seq = 0

/** Prononce un texte (interrompt toute lecture en cours). */
export function speak(text: string, opts: { rate?: number } = {}): Promise<void> {
  seq++
  return say(text, opts)
}

function say(text: string, opts: { rate?: number } = {}): Promise<void> {
  if (!ttsSupported() || !text) return Promise.resolve()
  const my = ++token
  const busy = speechSynthesis.speaking || speechSynthesis.pending
  if (busy) speechSynthesis.cancel()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'fr-FR'
    if (voice) u.voice = voice
    u.rate = opts.rate ?? rate
    u.pitch = 1.05
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        resolve()
      }
    }
    u.onend = finish
    u.onerror = finish
    setTimeout(finish, 1500 + text.length * 120)
    if (busy) {
      // Petit délai : certains navigateurs ignorent un speak() juste après cancel().
      setTimeout(() => my === token && speechSynthesis.speak(u), 30)
    } else speechSynthesis.speak(u)
  })
}

/** Assemble les segments en une seule phrase : un seul énoncé évite les blancs entre segments. */
export function joinParts(parts: string[]): string {
  return parts
    .filter(Boolean)
    .reduce((acc, p) => (acc ? acc + (/[.!?:;,…]$/.test(acc) ? ' ' : ', ') + p : p), '')
}

/** Prononce plusieurs segments d'un seul trait (interrompt toute lecture en cours). */
export function speakSeq(parts: string[]): Promise<void> {
  return speak(joinParts(parts))
}

export function stopSpeaking() {
  token++
  seq++
  if (ttsSupported()) speechSynthesis.cancel()
}

/** Préférences globales lues par les exercices. */
export const prefs = { prompts: true }

/** Lit la consigne (si activé) puis le contenu à entendre. */
export function speakPrompt(prompt: string, ...content: string[]) {
  void speakSeq(prefs.prompts ? [prompt, ...content] : content)
}
