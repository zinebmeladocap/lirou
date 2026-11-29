import { RAW_WORDS } from '../data/words'
import { CONSONANT_PHONEMES, GRAPHEMES, SOUND_OF_GRAPHEME, graphemeText } from '../data/sounds'

export interface G {
  id: string
  text: string
  silent: boolean
}

export interface Word {
  text: string
  emoji: string
  syllables: G[][]
  graphemes: G[]
  /** Phonèmes prononcés, dans l'ordre */
  phonemes: string[]
  /** Contient un groupe consonne + r/l (br, pl, tr…) */
  cluster: boolean
}

export function parseWord(text: string, emoji: string, code: string): Word {
  const syllables = code.split('|').map((syl) =>
    syl.split('.').map((raw) => {
      const silent = raw.startsWith('~')
      const id = silent ? raw.slice(1) : raw
      return { id, text: graphemeText(id), silent }
    }),
  )
  const graphemes = syllables.flat()
  const spoken = graphemes.filter((g) => !g.silent)
  const phonemes = spoken.flatMap((g) => GRAPHEMES[g.id] ?? [])
  let cluster = false
  for (let i = 0; i < spoken.length - 1; i++) {
    const a = GRAPHEMES[spoken[i].id] ?? []
    const b = GRAPHEMES[spoken[i + 1].id] ?? []
    if (a.length === 1 && b.length === 1 && 'pbtdkgfv'.includes(a[0]) && a[0].length === 1 && (b[0] === 'r' || b[0] === 'l')) {
      cluster = true
    }
  }
  return { text, emoji, syllables, graphemes, phonemes, cluster }
}

export const WORDS: Word[] = RAW_WORDS.map(([t, e, c]) => parseWord(t, e, c))
export const WORD_BY_TEXT: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.text, w]))

export const syllableText = (syl: G[]) => syl.map((g) => g.text).join('')

/** Un mot est décodable si tous ses graphèmes prononcés ont été enseignés. */
export function isDecodable(word: Word, known: Set<string>): boolean {
  if (word.cluster && !known.has('cl')) return false
  return word.graphemes.every((g) => g.silent || known.has(SOUND_OF_GRAPHEME[g.id]))
}

export function containsSound(word: Word, soundGraphemes: string[]): boolean {
  return word.graphemes.some((g) => !g.silent && soundGraphemes.includes(g.id))
}

export function hasPhoneme(word: Word, phoneme: string): boolean {
  return word.phonemes.includes(phoneme)
}

export const isConsonantPhoneme = (p: string) => CONSONANT_PHONEMES.has(p)
