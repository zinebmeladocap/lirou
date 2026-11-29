import { NODES, UNITS } from '../data/curriculum'

/** Test de positionnement adaptatif : un son = une question, unité par unité. */
export interface PlacementState {
  unit: number
  pos: number
  known: string[]
  unknown: string[]
  unitFails: number
  weakStreak: number
  done: boolean
}

export const startPlacement = (): PlacementState => ({ unit: 0, pos: 0, known: [], unknown: [], unitFails: 0, weakStreak: 0, done: false })

export const currentSound = (st: PlacementState): string | null => (st.done ? null : UNITS[st.unit].sounds[st.pos])

/** Unité « fragile » : au moins la moitié des sons non reconnus. */
const isWeak = (fails: number, size: number) => fails >= Math.max(1, Math.ceil(size / 2))

/** Le test s'arrête après deux unités fragiles de suite (inutile de mettre l'enfant en échec plus longtemps). */
export function answerPlacement(st: PlacementState, ok: boolean): PlacementState {
  const sid = currentSound(st)
  if (!sid) return st
  const next: PlacementState = {
    ...st,
    known: ok ? [...st.known, sid] : st.known,
    unknown: ok ? st.unknown : [...st.unknown, sid],
    unitFails: st.unitFails + (ok ? 0 : 1),
    pos: st.pos + 1,
  }
  const sounds = UNITS[st.unit].sounds
  if (next.pos < sounds.length) return next
  next.weakStreak = isWeak(next.unitFails, sounds.length) ? st.weakStreak + 1 : 0
  next.unit = st.unit + 1
  next.pos = 0
  next.unitFails = 0
  next.done = next.weakStreak >= 2 || next.unit >= UNITS.length
  return next
}

/** Progression approximative du test (0 → 1). */
export const placementProgress = (st: PlacementState) => (st.done ? 1 : (st.unit + st.pos / UNITS[st.unit].sounds.length) / UNITS.length)

/** Séances du parcours validées par le test : sons connus + révision/défi des unités entièrement maîtrisées. */
export function placementCompletion(known: Iterable<string>): string[] {
  const k = new Set(known)
  return NODES.filter((n) => {
    if (n.soundId) return k.has(n.soundId)
    if (n.kind === 'review' || n.kind === 'challenge') {
      const u = UNITS[n.unit]
      return !u.stories?.length && u.sounds.every((s) => k.has(s))
    }
    return false
  }).map((n) => n.id)
}
