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
/** Jeton d'une annonce protégée (`keep`) que la fermeture d'un exercice ne doit pas couper. */
let kept = -1

type SayOpts = { rate?: number; keep?: boolean }

/** Prononce un texte (interrompt toute lecture en cours). */
export function speak(text: string, opts: SayOpts = {}): Promise<void> {
  return say(text, opts)
}

/** Garde une référence vers l'énoncé en cours (sinon Chrome peut le perdre et ne jamais le lire). */
let current: SpeechSynthesisUtterance | null = null

function say(text: string, opts: SayOpts = {}): Promise<void> {
  if (!ttsSupported() || !text) return Promise.resolve()
  const my = ++token
  kept = opts.keep ? my : -1
  const synth = speechSynthesis
  const busy = synth.speaking || synth.pending
  if (busy) synth.cancel()
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        resolve()
      }
    }
    // Certains navigateurs (Android surtout) perdent un énoncé lancé juste après cancel(),
    // ou restent bloqués sans rien dire : on relance si la lecture n'a pas démarré.
    const attempt = (n: number) => {
      if (my !== token || done) return finish()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'fr-FR'
      if (voice) u.voice = voice
      u.rate = opts.rate ?? rate
      u.pitch = 1.05
      let started = false
      const retry = () => {
        if (my !== token || done || started) return
        if (n >= 3) return finish()
        synth.cancel()
        setTimeout(() => attempt(n + 1), 250 + 150 * n)
      }
      u.onstart = () => (started = true)
      u.onend = finish
      u.onerror = () => (started ? finish() : retry())
      current = u
      synth.resume()
      synth.speak(u)
      // Pas démarré à temps (énoncé perdu ou moteur bloqué) : on relance, en laissant chaque fois
      // un peu plus de temps (voix en ligne plus lentes à démarrer).
      setTimeout(retry, 700 + 500 * n)
    }
    setTimeout(() => attempt(0), busy ? 80 : 0)
    setTimeout(finish, 6000 + text.length * 120)
  })
}

export const currentUtterance = () => current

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

/** Coupe la voix. Sans `force`, une annonce protégée (`keep`) continue. */
export function stopSpeaking(force = false) {
  if (!force && kept === token) return
  token++
  if (ttsSupported()) speechSynthesis.cancel()
}

/** Préférences globales lues par les exercices. */
export const prefs = { prompts: true }

/** Lit la consigne (si activé) puis le contenu à entendre. */
export function speakPrompt(prompt: string, ...content: string[]) {
  void speakSeq(prefs.prompts ? [prompt, ...content] : content)
}
