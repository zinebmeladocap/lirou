import { NODES, UNITS } from '../data/curriculum'
import { SOUND_BY_ID } from '../data/sounds'
import { hasHomophone } from '../audio/pronounce'
import { WORDS, WORD_BY_TEXT } from './words'
import { one, pick, shuffle, spellCV, type Ex } from './generator'

/**
 * Test de positionnement par paliers, du plus simple au plus complexe :
 * voyelles → syllabes simples (ma, to) → sons à deux lettres (ch, ou, on…)
 * → syllabes avec ces sons (mou, mon…) → syllabes à trois lettres (gro, pla…) → mots.
 * Un palier trop facile est écourté ; le test s'arrête dès qu'un palier devient difficile,
 * pour ne jamais mettre l'enfant en échec trop longtemps.
 */
export interface Stage {
  id: 'voyelles' | 'syllabes' | 'sons' | 'syllabes2' | 'groupes' | 'mots'
  title: string
  /** annonce orale/écrite du palier */
  intro: string
  /** nombre d'erreurs qui arrêtent le palier */
  maxFails: number
  /** si les N premières réponses sont justes, le reste du palier est validé d'office */
  quickPass?: number
}

export const STAGES: Stage[] = [
  { id: 'voyelles', title: 'Les lettres', intro: 'Écoute bien et touche la bonne lettre.', maxFails: 2 },
  { id: 'syllabes', title: 'Les syllabes', intro: 'Maintenant, les syllabes ! Touche celle que tu entends.', maxFails: 3, quickPass: 6 },
  { id: 'sons', title: 'Les sons à deux lettres', intro: 'Des sons écrits avec deux lettres, comme ou et on !', maxFails: 3, quickPass: 6 },
  { id: 'syllabes2', title: 'Syllabes avec ces sons', intro: 'Avec ces sons, on fait des syllabes : mou, mon…', maxFails: 2, quickPass: 5 },
  { id: 'groupes', title: 'Les syllabes à trois lettres', intro: 'Plus difficile : des syllabes à trois lettres, comme gro !', maxFails: 2 },
  { id: 'mots', title: 'Les mots', intro: 'Dernier niveau : lis le mot et touche la bonne image !', maxFails: 3, quickPass: 6 },
]

const VOWELS = ['a', 'i', 'o', 'u', 'é', 'e']
const CONSONANTS = ['l', 'm', 'p', 'r', 't', 's', 'f', 'n', 'v', 'j', 'd', 'b', 'k', 'g']
const COMPLEX = ['ch', 'ou', 'on', 'an', 'oi', 'in', 'eu', 'au', 'è', 'ai']
/** Sons que l'oreille ne distingue pas : jamais proposés ensemble. */
const SAME_SOUND: Record<string, string[]> = { è: ['ai'], ai: ['è'], au: ['o', 'eau'], eau: ['o', 'au'], o: ['au', 'eau'] }

/** Syllabes du palier 4 : consonne + graphème du son (prononcées par un mot réel). */
const COMPLEX_SYL: Record<string, [string, string][]> = {
  ch: [['ch', 'a'], ['ch', 'o'], ['ch', 'i'], ['ch', 'ou']],
  ou: [['m', 'ou'], ['f', 'ou'], ['k', 'ou'], ['p', 'ou'], ['s', 'ou']],
  on: [['m', 'on'], ['t', 'on'], ['s', 'on'], ['b', 'on'], ['l', 'on']],
  an: [['b', 'an'], ['d', 'an'], ['v', 'an'], ['l', 'an'], ['t', 'an']],
  oi: [['m', 'oi'], ['t', 'oi'], ['r', 'oi'], ['l', 'oi'], ['v', 'oi']],
  in: [['v', 'in'], ['f', 'in'], ['p', 'in'], ['l', 'in'], ['b', 'in']],
  eu: [['f', 'eu'], ['j', 'eu'], ['p', 'eu'], ['d', 'eu']],
  au: [['b', 'eau'], ['p', 'eau'], ['s', 'eau'], ['p', 'au'], ['s', 'au']],
  è: [['m', 'è'], ['l', 'è'], ['p', 'è'], ['f', 'è']],
  ai: [['l', 'ai'], ['m', 'ai'], ['f', 'ai'], ['v', 'ai']],
}
const OTHER_VOWELS = ['a', 'i', 'o', 'u', 'ou', 'on', 'an', 'oi', 'in', 'eu']

/** Syllabes à trois lettres (consonne + l/r + voyelle). */
const CLUSTERS = ['pla', 'gro', 'tri', 'bri', 'fri', 'pri', 'cri', 'gri', 'bra', 'dra', 'clo', 'flo', 'tro']

const WORD_ITEMS: [string, string][] = [
  ['z', 'zèbre'], ['sz', 'rose'], ['cs', 'citron'], ['gj', 'girafe'], ['guqu', 'requin'], ['gn', 'montagne'],
  ['ill', 'soleil'], ['ph', 'éléphant'], ['er', 'panier'], ['x', 'taxi'], ['yw', 'pyjama'], ['ien', 'chien'],
]

export interface PlacementState {
  stage: number
  pos: number
  /** éléments à tester dans le palier courant */
  items: string[]
  fails: number
  known: string[]
  unknown: string[]
  /** sons à deux lettres reconnus seuls (à confirmer en syllabe) */
  heard: string[]
  /** le palier précédent vient d'être réussi : afficher l'écran d'encouragement */
  cleared: boolean
  /** palier « sons » échoué : on finit par les syllabes déjà reconnues puis on s'arrête */
  lastStage: boolean
  done: boolean
}

function itemsFor(stage: number, st: Pick<PlacementState, 'heard'>): string[] {
  switch (STAGES[stage].id) {
    case 'voyelles':
      return VOWELS
    case 'syllabes':
      return CONSONANTS
    case 'sons':
      return COMPLEX
    case 'syllabes2':
      return st.heard
    case 'groupes':
      return pick(CLUSTERS, 4)
    case 'mots':
      return WORD_ITEMS.map(([s]) => s)
  }
}

export function startPlacement(): PlacementState {
  return { stage: 0, pos: 0, items: VOWELS, fails: 0, known: [], unknown: [], heard: [], cleared: false, lastStage: false, done: false }
}

const uniq = <T,>(a: T[]) => [...new Set(a)]

/** Enregistre une réponse et avance (palier suivant, fin du test…). */
export function answerPlacement(st: PlacementState, ok: boolean): PlacementState {
  if (st.done) return st
  const stage = STAGES[st.stage]
  const item = st.items[st.pos]
  const next: PlacementState = { ...st, pos: st.pos + 1, fails: st.fails + (ok ? 0 : 1), cleared: false }

  if (stage.id === 'sons') {
    if (ok) next.heard = [...st.heard, item]
    else next.unknown = [...st.unknown, item]
  } else if (stage.id !== 'groupes') {
    if (ok) next.known = [...st.known, item]
    else next.unknown = [...st.unknown, item]
  }

  const failed = next.fails >= stage.maxFails
  const quick = !!stage.quickPass && next.pos === stage.quickPass && next.fails === 0
  const finished = failed || quick || next.pos >= st.items.length
  if (!finished) return next

  // Sans faute sur les premiers éléments : le reste du palier est considéré acquis (test plus court pour les bons lecteurs).
  if (quick && stage.id === 'sons') next.heard = uniq([...next.heard, ...st.items.slice(next.pos)])
  else if (quick) next.known = uniq([...next.known, ...st.items.slice(next.pos)])
  if (stage.id === 'groupes') {
    if (failed) next.unknown = [...next.unknown, 'cl']
    else next.known = [...next.known, 'cl']
  }

  // Palier « sons » raté : on confirme quand même en syllabe les sons reconnus, puis on s'arrête
  // (le test se termine sur une réussite).
  const confirmThenStop = failed && stage.id === 'sons' && next.heard.length > 0
  if ((failed && !confirmThenStop) || st.lastStage) return { ...next, done: true }
  if (confirmThenStop) next.lastStage = true

  const idx = st.stage + 1
  const items = idx < STAGES.length ? itemsFor(idx, next) : []
  if (!items.length) return { ...next, done: true }
  return { ...next, stage: idx, pos: 0, fails: 0, items, cleared: true }
}

/** Progression approximative du test (0 → 1). */
export const placementProgress = (st: PlacementState) =>
  st.done ? 1 : (st.stage + st.pos / Math.max(1, st.items.length)) / STAGES.length

// ---------------------------------------------------------------------------
// Questions

const cv = (c: string, v: string) => spellCV(c, v)?.text ?? null
const SAFE = new Set(['la', 'ma', 'sa', 'fa', 'va', 'ta', 'lu', 'su', 'nu', 'vu', 'pu', 'tu', 'du', 'bu', 'si', 'le', 'me', 'se', 'ne', 'je', 'te', 'de'])
const speakable = (t: string) => hasHomophone(t) || SAFE.has(t)

function syllableQ(key: string, sound: string, answer: string, distractors: string[]): Ex | null {
  const opts = uniq(distractors.filter((d) => d && d !== answer)).slice(0, 3)
  if (opts.length < 3) return null
  return { kind: 'syllable', key, sounds: [sound], answer, options: shuffle([answer, ...opts]) }
}

function vowelQ(key: string, sid: string): Ex {
  const others = pick(VOWELS.filter((v) => v !== sid), 3).map((v) => SOUND_BY_ID[v])
  return { kind: 'find', key, sounds: [sid], sound: SOUND_BY_ID[sid], options: shuffle([SOUND_BY_ID[sid], ...others]) }
}

function simpleSylQ(key: string, c: string): Ex | null {
  const vs = shuffle(['a', 'i', 'o', 'u', 'é'])
  const v = vs.find((x) => cv(c, x) && speakable(cv(c, x)!)) ?? vs.find((x) => cv(c, x))!
  const answer = cv(c, v)!
  const sameV = shuffle(CONSONANTS.filter((x) => x !== c))
    .map((x) => cv(x, v))
    .filter((t): t is string => !!t)
  const sameC = shuffle(['a', 'i', 'o', 'u', 'é'].filter((x) => x !== v))
    .map((x) => cv(c, x))
    .filter((t): t is string => !!t)
  return syllableQ(key, c, answer, [sameV[0], sameV[1], sameC[0], sameV[2]])
}

function complexFindQ(key: string, sid: string): Ex {
  const banned = new Set([sid, ...(SAME_SOUND[sid] ?? [])])
  const others = pick(COMPLEX.filter((s) => !banned.has(s)), 3).map((s) => SOUND_BY_ID[s])
  return { kind: 'find', key, sounds: [sid], sound: SOUND_BY_ID[sid], options: shuffle([SOUND_BY_ID[sid], ...others]) }
}

const spell = (c: string, v: string) => (c === 'k' ? (/^[aou]/.test(v) ? 'c' : 'k') : c) + v

function complexSylQ(key: string, sid: string): Ex | null {
  const [c, v] = one(COMPLEX_SYL[sid])!
  const answer = spell(c, v)
  if (sid === 'ch') {
    const others = ['s', 'j', 'k', 'f'].map((x) => spell(x, v))
    return syllableQ(key, sid, answer, shuffle(others))
  }
  const banned = new Set([v, ...(SAME_SOUND[v] ?? [])])
  const others = shuffle(OTHER_VOWELS.filter((x) => !banned.has(x))).map((x) => spell(c, x))
  // au moins une autre voyelle « à deux lettres » pour bien tester (mou / mon)
  const complexFirst = [...others.filter((o) => o.length > 2), ...others.filter((o) => o.length <= 2)]
  return syllableQ(key, sid, answer, [complexFirst[0], complexFirst[1], others.find((o) => o.length <= 2) ?? complexFirst[2]])
}

function clusterQ(key: string, syl: string): Ex | null {
  const [c1, c2, ...rest] = syl
  const v = rest.join('')
  const swap = c2 === 'r' ? 'l' : 'r'
  const firsts = shuffle(['p', 'b', 't', 'd', 'g', 'f', 'c'].filter((x) => x !== c1))
  return syllableQ(key, 'cl', syl, [c1 + v, c1 + swap + v, firsts[0] + c2 + v, firsts[1] + c2 + v])
}

function wordQ(key: string, sid: string): Ex | null {
  const text = WORD_ITEMS.find(([s]) => s === sid)?.[1]
  const word = text ? WORD_BY_TEXT[text] : undefined
  if (!word) return null
  const opts = pick(WORDS.filter((w) => w.text !== word.text && w.emoji !== word.emoji), 3)
  return { kind: 'read', key, sounds: [sid], word, options: shuffle([word, ...opts]) }
}

/** Question du test pour l'élément courant. */
export function placementQuestion(st: PlacementState): Ex | null {
  if (st.done) return null
  const item = st.items[st.pos]
  const key = `pl-${st.stage}-${st.pos}-${item}`
  switch (STAGES[st.stage].id) {
    case 'voyelles':
      return vowelQ(key, item)
    case 'syllabes':
      return simpleSylQ(key, item)
    case 'sons':
      return complexFindQ(key, item)
    case 'syllabes2':
      return complexSylQ(key, item)
    case 'groupes':
      return clusterQ(key, item)
    case 'mots':
      return wordQ(key, item)
  }
}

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
