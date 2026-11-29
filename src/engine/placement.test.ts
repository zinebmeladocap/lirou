import { describe, expect, it } from 'vitest'
import { NODES, SOUND_ORDER } from '../data/curriculum'
import { SOUND_BY_ID } from '../data/sounds'
import { placementQuestion } from './generator'
import { answerPlacement, currentSound, placementCompletion, startPlacement } from './placement'

const run = (knows: (sid: string) => boolean) => {
  let st = startPlacement()
  let asked = 0
  while (!st.done) {
    st = answerPlacement(st, knows(currentSound(st)!))
    asked++
  }
  return { st, asked }
}

describe('test de niveau', () => {
  it('propose une question à 4 choix contenant la bonne réponse pour chaque son', () => {
    for (const sid of SOUND_ORDER) {
      for (let i = 0; i < 5; i++) {
        const ex = placementQuestion(SOUND_BY_ID[sid], [])
        if (!ex) throw new Error(`pas de question pour ${sid}`)
        if (ex.kind === 'syllable') {
          expect(ex.options, sid).toHaveLength(4)
          expect(ex.options, sid).toContain(ex.answer)
        } else if (ex.kind === 'find' || ex.kind === 'read') expect(ex.options.length, sid).toBe(4)
        else throw new Error(`type inattendu ${ex.kind}`)
      }
    }
  })

  it("s'arrête vite pour un enfant débutant", () => {
    const { st, asked } = run(() => false)
    expect(asked).toBe(9)
    expect(st.known).toEqual([])
    expect(placementCompletion(st.known)).toEqual([])
  })

  it('place un lecteur partiel sur le premier son inconnu (lettres + syllabes simples, sans ch/ou/on/oi)', () => {
    const unknown = new Set(['ch', 'ou', 'on', 'an', 'in', 'oi', 'è', 'ai', 'eu', 'au'])
    const { st } = run((s) => !unknown.has(s) && SOUND_ORDER.indexOf(s) < SOUND_ORDER.indexOf('ou'))
    expect(st.known).toEqual(expect.arrayContaining(['a', 'm', 'p', 't', 's', 'b']))
    expect(st.known).not.toContain('ch')
    const done = new Set(placementCompletion(st.known))
    expect(NODES.find((n) => !done.has(n.id))!.id).toBe('d-ch')
    expect(done.has('c-1')).toBe(true) // unité 2 (l r m) entièrement validée
    expect(done.has('c-2')).toBe(false) // unité 3 incomplète (ch)
    expect(done.has('d-p')).toBe(true)
  })
})
