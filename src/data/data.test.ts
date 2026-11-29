import { describe, expect, it } from 'vitest'
import { RAW_WORDS } from './words'
import { GRAPHEMES, SOUNDS, SOUND_BY_ID, SOUND_OF_GRAPHEME } from './sounds'
import { NODES, UNITS, soundRank } from './curriculum'
import { SENTENCES } from './texts'
import { WORDS, WORD_BY_TEXT, isDecodable } from '../engine/words'

describe('banque de mots', () => {
  it('chaque décomposition reconstruit exactement le mot', () => {
    for (const w of WORDS) {
      expect(w.graphemes.map((g) => g.text).join(''), w.text).toBe(w.text)
    }
  })

  it('tous les graphèmes sont connus et enseignés par une leçon', () => {
    for (const w of WORDS) {
      for (const g of w.graphemes) {
        expect(GRAPHEMES[g.id], `${w.text}: ${g.id}`).toBeDefined()
        if (!g.silent) expect(SOUND_OF_GRAPHEME[g.id], `${w.text}: ${g.id}`).toBeDefined()
      }
    }
  })

  it('pas de doublon de mot ni d’image', () => {
    expect(new Set(RAW_WORDS.map((w) => w[0])).size).toBe(RAW_WORDS.length)
    expect(new Set(RAW_WORDS.map((w) => w[1])).size).toBe(RAW_WORDS.length)
  })

  it('chaque son a un mot-repère et des mots décodables à sa découverte', () => {
    for (const s of SOUNDS) {
      expect(WORD_BY_TEXT[s.key], s.key).toBeDefined()
    }
    for (const node of NODES.filter((n) => n.kind === 'practice')) {
      const known = new Set(NODES.filter((n) => n.kind === 'discover' && n.index <= node.index).map((n) => n.soundId!))
      const sound = SOUND_BY_ID[node.soundId!]
      const target = WORDS.filter((w) => isDecodable(w, known) && (sound.graphemes.length === 0 ? w.cluster : w.graphemes.some((g) => !g.silent && sound.graphemes.includes(g.id))))
      expect(target.length, `mots pour ${node.id}`).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('parcours', () => {
  it('contient 14 unités et 112 séances', () => {
    expect(UNITS).toHaveLength(14)
    expect(NODES).toHaveLength(112)
  })

  it('les phrases référencent des sons existants', () => {
    for (const s of SENTENCES) expect(soundRank(s.after), s.text).toBeGreaterThanOrEqual(0)
  })
})
