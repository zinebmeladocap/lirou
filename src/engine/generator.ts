import { NODES, UNITS, knownSoundsAt, soundRank, type LessonNode } from '../data/curriculum'
import { CONSONANT_SOUNDS, GRAPHEMES, SOUNDS, SOUND_BY_ID, VOWEL_PARTNERS, graphemeText, type Sound } from '../data/sounds'
import { SENTENCES, STORIES, type Sentence, type Story, type StoryQuestion } from '../data/texts'
import { WORDS, containsSound, hasPhoneme, isDecodable, syllableText, type Word } from './words'

type ExBody =
  | { kind: 'intro'; sound: Sound; word: Word }
  | { kind: 'fusion'; c: string; v: string; syl: string }
  | { kind: 'detect'; sound: Sound; word: Word; answer: boolean }
  | { kind: 'find'; sound: Sound; options: Sound[] }
  | { kind: 'syllable'; answer: string; options: string[] }
  | { kind: 'read'; word: Word; options: Word[] }
  | { kind: 'missing'; word: Word; gi: number; options: string[] }
  | { kind: 'build'; word: Word; tiles: string[] }
  | { kind: 'pairs'; words: Word[] }
  | { kind: 'sentence'; sentence: Sentence; options: string[] }
  | { kind: 'story'; story: Story }
  | { kind: 'question'; q: StoryQuestion; options: string[] }

export type Ex = ExBody & { key: string; sounds: string[]; retry?: boolean }
export type ExKind = Ex['kind']

export const UNGRADED: ExKind[] = ['intro', 'fusion', 'story']
export const isGraded = (e: Ex) => !UNGRADED.includes(e.kind)

// ---------- utilitaires aléatoires ----------
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const pick = <T,>(arr: T[], n: number) => shuffle(arr).slice(0, n)
const one = <T,>(arr: T[]): T | undefined => arr[Math.floor(Math.random() * arr.length)]

// ---------- syllabes ----------
interface Syl {
  text: string
  c: string
  v: string
  /** parties écrites (consonne / voyelle) pour l'animation de fusion */
  ct?: string
  vt?: string
}

const VOWEL_PHON: Record<string, string> = { ai: 'è', au: 'o' }
const vphon = (v: string) => VOWEL_PHON[v] ?? v

function spellCV(c: string, v: string): Syl | null {
  const back = /^(a|o|u)/.test(v)
  if (c === 'k') return { text: (back ? 'c' : 'k') + v, c: 'k', v: vphon(v), ct: back ? 'c' : 'k', vt: v }
  if (c === 'g') return back ? { text: 'g' + v, c: 'g', v: vphon(v), ct: 'g', vt: v } : null
  if (c === 'gn' && !back && v !== 'é' && v !== 'e') return null
  return { text: c + v, c, v: vphon(v), ct: c, vt: v }
}

function allSyllables(known: Set<string>): Syl[] {
  const out: Syl[] = []
  for (const c of CONSONANT_SOUNDS) {
    if (!known.has(c)) continue
    for (const v of VOWEL_PARTNERS) {
      if (!known.has(v)) continue
      const s = spellCV(c, v)
      if (s) out.push(s)
    }
  }
  return out
}

function syllablesFor(sound: Sound, known: Set<string>): Syl[] {
  const vowels = VOWEL_PARTNERS.filter((v) => known.has(v))
  const cons = CONSONANT_SOUNDS.filter((c) => known.has(c))
  const id = sound.id
  if (CONSONANT_SOUNDS.includes(id)) return vowels.map((v) => spellCV(id, v)).filter((s): s is Syl => !!s)
  if (id === 'ph') return vowels.filter((v) => v.length <= 2).map((v) => ({ text: 'ph' + v, c: 'f', v: vphon(v), ct: 'ph', vt: v }))
  if (sound.kind === 'vowel') return cons.map((c) => spellCV(c, id)).filter((s): s is Syl => !!s)
  if (id === 'cl') {
    const out: Syl[] = []
    for (const c of ['p', 'b', 't', 'd', 'k', 'g', 'f', 'v']) {
      if (!known.has(c)) continue
      for (const l of ['r', 'l']) {
        if (l === 'l' && 'tdv'.includes(c)) continue
        for (const v of ['a', 'i', 'o', 'u', 'é', 'ou', 'on', 'an']) {
          if (known.has(v)) out.push({ text: (c === 'k' ? 'c' : c) + l + v, c: c + l, v, ct: (c === 'k' ? 'c' : c) + l, vt: v })
        }
      }
    }
    return out
  }
  const fixed: Record<string, [string, string, string][]> = {
    cs: [['ce', 's', 'ə'], ['ci', 's', 'i'], ['cé', 's', 'é'], ['ça', 's', 'a'], ['ço', 's', 'o'], ['çu', 's', 'u']],
    gj: [['ge', 'j', 'ə'], ['gi', 'j', 'i'], ['gé', 'j', 'é']],
    guqu: [['gui', 'g', 'i'], ['gue', 'g', 'ə'], ['gué', 'g', 'é'], ['qui', 'k', 'i'], ['que', 'k', 'ə'], ['qua', 'k', 'a'], ['quo', 'k', 'o']],
  }
  return (fixed[id] ?? []).map(([text, c, v]) => ({ text, c, v }))
}

function syllableExercise(answer: Syl, pool: Syl[], soundId: string): Ex | null {
  const same = (a: Syl, b: Syl) => a.c === b.c && a.v === b.v
  const candidates = pool.filter((s) => !same(s, answer) && s.text !== answer.text)
  const near = shuffle(candidates.filter((s) => s.c === answer.c || s.v === answer.v))
  const chosen: Syl[] = []
  for (const s of [...near, ...shuffle(candidates)]) {
    if (chosen.length >= 2) break
    if (!chosen.some((c) => same(c, s))) chosen.push(s)
  }
  if (chosen.length < 2) return null
  return { kind: 'syllable', key: '', sounds: [soundId], answer: answer.text, options: shuffle([answer.text, ...chosen.map((s) => s.text)]) }
}

// ---------- contexte ----------
interface Ctx {
  known: Set<string>
  decodable: Word[]
  syllPool: Syl[]
  sentences: Sentence[]
}

function makeCtx(knownIds: string[]): Ctx {
  const known = new Set(knownIds)
  const maxRank = Math.max(...knownIds.map(soundRank))
  return {
    known,
    decodable: WORDS.filter((w) => isDecodable(w, known)),
    syllPool: allSyllables(known),
    sentences: SENTENCES.filter((s) => soundRank(s.after) <= maxRank),
  }
}

const wordsWith = (pool: Word[], sound: Sound) =>
  sound.id === 'cl' ? pool.filter((w) => w.cluster) : pool.filter((w) => containsSound(w, sound.graphemes))

function soundsOfWord(w: Word, ctx: Ctx): string[] {
  const ids = new Set<string>()
  for (const g of w.graphemes) {
    if (g.silent) continue
    const s = SOUNDS.find((x) => x.graphemes.includes(g.id))
    if (s && ctx.known.has(s.id)) ids.add(s.id)
  }
  return [...ids]
}

// ---------- fabriques d'exercices ----------
function readEx(word: Word, ctx: Ctx, tag?: string): Ex {
  const others = ctx.decodable.length >= 6 ? ctx.decodable : WORDS
  const opts = pick(others.filter((w) => w.text !== word.text), 2)
  return { kind: 'read', key: '', sounds: tag ? [tag] : soundsOfWord(word, ctx), word, options: shuffle([word, ...opts]) }
}

function missingEx(word: Word, ctx: Ctx, sound?: Sound): Ex | null {
  const idx = word.graphemes
    .map((g, i) => ({ g, i }))
    .filter(({ g }) => !g.silent && (sound ? sound.graphemes.includes(g.id) : true))
  const target = one(idx)
  if (!target) return null
  const ans = target.g
  const ansPh = (GRAPHEMES[ans.id] ?? []).join('')
  const candidates = SOUNDS.filter((s) => s.graphemes.length && (ctx.known.has(s.id) || soundRank(s.id) < 8))
    .map((s) => s.graphemes[0])
    .filter((gid) => graphemeText(gid) !== ans.text && (GRAPHEMES[gid] ?? []).join('') !== ansPh)
  const same = candidates.filter((gid) => (GRAPHEMES[gid]?.length ?? 0) > 0 && /[aeiouéèêyœ]/.test(gid[0]) === /[aeiouéèêyœ]/.test(ans.text[0]))
  const distract = [...new Set(pick(same.length >= 2 ? same : candidates, 2).map(graphemeText))]
  if (distract.length < 2) return null
  return { kind: 'missing', key: '', sounds: sound ? [sound.id] : soundsOfWord(word, ctx), word, gi: target.i, options: shuffle([ans.text, ...distract]) }
}

function buildEx(word: Word, ctx: Ctx, tag?: string): Ex {
  let tiles: string[]
  if (word.syllables.length >= 2) {
    tiles = word.syllables.map(syllableText)
    const extra = one(ctx.decodable.flatMap((w) => w.syllables.map(syllableText)).filter((t) => !tiles.includes(t)))
    if (extra) tiles.push(extra)
  } else {
    tiles = word.graphemes.map((g) => g.text)
    const extra = one(['a', 'i', 'o', 'u', 'l', 'r', 'm', 's', 'p', 't'].filter((t) => !tiles.includes(t)))
    if (extra) tiles.push(extra)
  }
  return { kind: 'build', key: '', sounds: tag ? [tag] : soundsOfWord(word, ctx), word, tiles: shuffle(tiles) }
}

function detectExs(sound: Sound, ctx: Ctx, n: number): Ex[] {
  if (!sound.detect) return []
  const yes = WORDS.filter((w) => hasPhoneme(w, sound.detect!))
  const no = WORDS.filter((w) => !hasPhoneme(w, sound.detect!))
  const pref = (list: Word[]) => {
    const dec = list.filter((w) => ctx.decodable.includes(w))
    return dec.length >= 3 ? [...pick(dec, 3), ...pick(list, 2)] : pick(list, 5)
  }
  const nYes = Math.ceil(n / 2)
  return shuffle([
    ...pref(yes).slice(0, nYes).map((word) => ({ word, answer: true })),
    ...pick(no, n - nYes).map((word) => ({ word, answer: false })),
  ]).map(({ word, answer }) => ({ kind: 'detect', key: '', sounds: [sound.id], sound, word, answer }) as Ex)
}

function findEx(sound: Sound, ctx: Ctx): Ex | null {
  if (!sound.graphemes.length) return null
  const ph = sound.detect
  const pool = SOUNDS.filter((s) => s.id !== sound.id && s.graphemes.length && s.detect !== ph && s.kind === sound.kind)
  const knownPool = pool.filter((s) => ctx.known.has(s.id))
  const nearby = pool.filter((s) => Math.abs(soundRank(s.id) - soundRank(sound.id)) <= 4)
  const others = pick(knownPool.length >= 2 ? knownPool : [...knownPool, ...nearby], 2)
  const uniq = others.filter((s, i) => others.findIndex((o) => o.id === s.id) === i)
  if (uniq.length < 2) return null
  return { kind: 'find', key: '', sounds: [sound.id], sound, options: shuffle([sound, ...uniq]) }
}

function pairsEx(pool: Word[]): Ex | null {
  if (pool.length < 4) return null
  const words = pick(pool, 4)
  return { kind: 'pairs', key: '', sounds: [], words }
}

function sentenceEx(s: Sentence): Ex {
  return { kind: 'sentence', key: '', sounds: [], sentence: s, options: shuffle([...s.options]) }
}

const compact = (list: (Ex | null | undefined)[]) => list.filter((e): e is Ex => !!e)

// ---------- leçons ----------
function discover(sound: Sound, ctx: Ctx): Ex[] {
  const key = WORDS.find((w) => w.text === sound.key)!
  const out: (Ex | null)[] = [{ kind: 'intro', key: '', sounds: [sound.id], sound, word: key }]
  const targets = wordsWith(ctx.decodable, sound)
  const anyTargets = wordsWith(WORDS, sound)
  const syls = syllablesFor(sound, ctx.known)
  const vowelOnly = !CONSONANT_SOUNDS.some((c) => ctx.known.has(c))

  if (vowelOnly) {
    out.push(...detectExs(sound, ctx, 4))
    out.push(findEx(sound, ctx), findEx(sound, ctx), findEx(sound, ctx))
    for (const w of pick(anyTargets, 3)) out.push(missingEx(w, ctx, sound))
    return compact(out)
  }

  if (syls.length && syls[0].ct) {
    const s = syls.find((x) => x.v === 'a') ?? syls[0]
    out.push({ kind: 'fusion', key: '', sounds: [sound.id], c: s.ct!, v: s.vt!, syl: s.text })
  }
  out.push(...detectExs(sound, ctx, 3))
  out.push(findEx(sound, ctx))
  for (const s of pick(syls, 3)) out.push(syllableExercise(s, ctx.syllPool.concat(syls), sound.id))
  const readPool = targets.length ? targets : ctx.decodable
  for (const w of pick(readPool, 2)) out.push(readEx(w, ctx, targets.length ? sound.id : undefined))
  const m = one(targets.length ? targets : anyTargets)
  if (m) out.push(missingEx(m, ctx, sound))
  const b = one(targets)
  if (b) out.push(buildEx(b, ctx, sound.id))
  return compact(out)
}

function practice(sound: Sound, ctx: Ctx): Ex[] {
  const targets = wordsWith(ctx.decodable, sound)
  const syls = syllablesFor(sound, ctx.known)
  const out: (Ex | null)[] = []
  const nSyl = syls.length ? 3 : 0
  for (const s of pick(syls, nSyl)) out.push(syllableExercise(s, ctx.syllPool.concat(syls), sound.id))
  const readPool = targets.length >= 2 ? targets : ctx.decodable
  for (const w of pick(readPool, nSyl ? 3 : 4)) out.push(readEx(w, ctx, targets.includes(w) ? sound.id : undefined))
  for (const w of pick(targets.length ? targets : ctx.decodable, 2)) out.push(buildEx(w, ctx, targets.includes(w) ? sound.id : undefined))
  for (const w of pick(targets, nSyl ? 1 : 2)) out.push(missingEx(w, ctx, sound))
  out.push(pairsEx(targets.length >= 4 ? targets : ctx.decodable))
  const sent = pick(ctx.sentences.filter((s) => s.after === sound.id), 1)
  const sents = sent.length ? sent : pick(ctx.sentences, 1)
  out.push(...sents.map(sentenceEx))
  out.push(...detectExs(sound, ctx, 1))
  return compact(out)
}

function mixed(focus: Sound[], ctx: Ctx, size: number, nSentences: number): Ex[] {
  const vowelOnly = !CONSONANT_SOUNDS.some((c) => ctx.known.has(c))
  const out: (Ex | null)[] = []
  if (vowelOnly) {
    for (const s of focus) out.push(findEx(s, ctx), ...detectExs(s, ctx, 1))
    for (const s of pick(focus, 3)) {
      const w = one(wordsWith(WORDS, s))
      if (w) out.push(missingEx(w, ctx, s))
    }
    return shuffle(compact(out)).slice(0, size)
  }
  for (const s of focus) {
    const targets = wordsWith(ctx.decodable, s)
    const w = one(targets)
    if (w) out.push(readEx(w, ctx, s.id))
    const syls = syllablesFor(s, ctx.known)
    const syl = one(syls)
    if (syl) out.push(syllableExercise(syl, ctx.syllPool.concat(syls), s.id))
    else if (w) out.push(missingEx(w, ctx, s))
  }
  for (const w of pick(ctx.decodable, 2)) out.push(buildEx(w, ctx))
  out.push(pairsEx(ctx.decodable))
  const body = shuffle(compact(out)).slice(0, size - nSentences)
  const sents = pick(ctx.sentences, nSentences).map(sentenceEx)
  const extra = pick(ctx.decodable, size - body.length - sents.length).map((w) => readEx(w, ctx))
  return [...body, ...extra, ...sents]
}

/** Échauffement de lecture (mots + une phrase) puis lecture de l'histoire et compréhension. */
function storyLesson(story: Story, ctx: Ctx): Ex[] {
  const warm = pick(ctx.decodable, 3)
  return [
    ...compact([pairsEx(ctx.decodable), ...warm.map((w) => readEx(w, ctx)), ...pick(ctx.sentences, 1).map(sentenceEx)]),
    { kind: 'story', key: '', sounds: [], story },
    ...story.questions.map((q) => ({ kind: 'question', key: '', sounds: [], q, options: shuffle([...q.options]) }) as Ex),
  ]
}

export interface Mastery {
  box: number
  due: string
  ok: number
  ko: number
}

/** Sons à réviser en priorité : échéance passée, puis boîte la plus basse. */
export function prioritySounds(known: string[], mastery: Record<string, Mastery>, today: string, n: number): string[] {
  return [...known]
    .sort((a, b) => {
      const ma = mastery[a]
      const mb = mastery[b]
      const da = ma ? (ma.due <= today ? 0 : 1) : 0
      const db = mb ? (mb.due <= today ? 0 : 1) : 0
      return da - db || (ma?.box ?? 0) - (mb?.box ?? 0) || soundRank(b) - soundRank(a)
    })
    .slice(0, n)
}

export function buildLesson(node: LessonNode, mastery: Record<string, Mastery>, today: string): Ex[] {
  const knownIds = knownSoundsAt(node)
  const ctx = makeCtx(knownIds)
  let list: Ex[]
  switch (node.kind) {
    case 'discover':
      list = discover(SOUND_BY_ID[node.soundId!], ctx)
      break
    case 'practice':
      list = practice(SOUND_BY_ID[node.soundId!], ctx)
      break
    case 'story':
      list = storyLesson(STORIES.find((s) => s.id === node.storyId)!, ctx)
      break
    case 'review': {
      const focus = prioritySounds(knownIds, mastery, today, 5).map((id) => SOUND_BY_ID[id])
      list = mixed(focus, ctx, 12, ctx.sentences.length ? 2 : 0)
      break
    }
    case 'challenge': {
      const unit = UNITS[node.unit]
      const focus = unit.sounds.map((id) => SOUND_BY_ID[id])
      list = mixed(focus.concat(pick(knownIds.filter((k) => !unit.sounds.includes(k)), 2).map((id) => SOUND_BY_ID[id])), ctx, 14, ctx.sentences.length ? 3 : 0)
      break
    }
  }
  return list.map((e, i) => ({ ...e, key: `${e.kind}-${i}` }))
}

/** Révision express quotidienne, hors parcours : sons dus selon la répétition espacée. */
export function buildDailyReview(completed: Set<string>, mastery: Record<string, Mastery>, today: string): Ex[] {
  const last = [...NODES].reverse().find((n) => completed.has(n.id))
  if (!last) return []
  const knownIds = knownSoundsAt(last)
  const ctx = makeCtx(knownIds)
  const focus = prioritySounds(knownIds, mastery, today, 5).map((id) => SOUND_BY_ID[id])
  return mixed(focus, ctx, 10, ctx.sentences.length ? 2 : 0).map((e, i) => ({ ...e, key: `${e.kind}-${i}` }))
}

// ---------- test de positionnement ----------
const BASE_VOWELS = ['a', 'i', 'o', 'u', 'é', 'e']
const normV = (v: string) => (v === 'ə' ? 'e' : v)

/**
 * Une question de test pour un son (4 choix) :
 * voyelles simples → retrouver la lettre entendue ;
 * consonnes / sons complexes → retrouver la syllabe entendue parmi des syllabes proches ;
 * sinon → lire un mot et choisir l'image.
 */
export function placementQuestion(sound: Sound, childKnown: Iterable<string>): Ex | null {
  const key = `pl-${sound.id}`
  if (BASE_VOWELS.includes(sound.id)) {
    const others = pick(SOUNDS.filter((s) => BASE_VOWELS.includes(s.id) && s.id !== sound.id), 3)
    return { kind: 'find', key, sounds: [sound.id], sound, options: shuffle([sound, ...others]) }
  }

  const base = new Set([...BASE_VOWELS, 'l', 'm', 'r', 'p', 't', ...childKnown, sound.id])
  const answer = one(syllablesFor(sound, base))
  if (answer) {
    const all = new Set(SOUNDS.map((s) => s.id))
    const pool = [...allSyllables(all), ...syllablesFor(SOUND_BY_ID.cl, all)]
    const consonantSide = sound.kind === 'consonant' || ['ph', 'cs', 'gj', 'guqu', 'cl'].includes(sound.id)
    const av = normV(answer.v)
    const near = pool.filter((s) =>
      consonantSide ? normV(s.v) === av && s.c !== answer.c : s.c === answer.c && normV(s.v) !== av,
    )
    const texts = [...new Set(shuffle(near).map((s) => s.text))].filter((t) => t !== answer.text).slice(0, 3)
    if (texts.length === 3) return { kind: 'syllable', key, sounds: [sound.id], answer: answer.text, options: shuffle([answer.text, ...texts]) }
  }

  const upTo = new Set(SOUNDS.filter((s) => soundRank(s.id) <= soundRank(sound.id) && soundRank(s.id) >= 0).map((s) => s.id))
  const candidates = wordsWith(WORDS, sound)
  const word = one(candidates.filter((w) => isDecodable(w, base))) ?? one(candidates.filter((w) => isDecodable(w, upTo))) ?? one(candidates)
  if (!word) return null
  const opts = pick(WORDS.filter((w) => w.text !== word.text && w.emoji !== word.emoji), 3)
  return { kind: 'read', key, sounds: [sound.id], word, options: shuffle([word, ...opts]) }
}
