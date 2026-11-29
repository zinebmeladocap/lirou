import { describe, expect, it } from 'vitest'
import { NODES } from '../data/curriculum'
import { sayable } from '../audio/pronounce'
import { STAGES, answerPlacement, placementCompletion, placementQuestion, startPlacement, type PlacementState } from './placement'

/** Simule un enfant : `knows(item, stageId)` dit s'il réussit l'élément. */
function run(knows: (item: string, stage: string) => boolean) {
  let st = startPlacement()
  const asked: string[] = []
  const stages = new Set<string>()
  while (!st.done) {
    if (st.cleared) st = { ...st, cleared: false }
    const ex = placementQuestion(st)
    if (!ex) throw new Error(`pas de question pour ${st.items[st.pos]}`)
    const item = st.items[st.pos]
    stages.add(STAGES[st.stage].id)
    asked.push(item)
    st = answerPlacement(st, knows(item, STAGES[st.stage].id))
  }
  return { st, asked, stages }
}

const firstNode = (st: PlacementState) => {
  const done = new Set(placementCompletion(st.known))
  return NODES.find((n) => !done.has(n.id))!.id
}

describe('test de niveau par paliers', () => {
  it('chaque question a 4 choix distincts contenant la bonne réponse', () => {
    for (let k = 0; k < 30; k++) {
      let st = startPlacement()
      while (!st.done) {
        st = { ...st, cleared: false }
        const ex = placementQuestion(st)!
        expect(ex).toBeTruthy()
        if (ex.kind === 'syllable') {
          expect(new Set(ex.options).size).toBe(4)
          expect(ex.options).toContain(ex.answer)
        } else if (ex.kind === 'find') {
          expect(new Set(ex.options.map((o) => o.id)).size).toBe(4)
          expect(ex.options.map((o) => o.id)).toContain(ex.sound.id)
        } else if (ex.kind === 'read') {
          expect(new Set(ex.options.map((o) => o.emoji)).size).toBe(4)
        } else throw new Error(ex.kind)
        st = answerPlacement(st, true)
      }
    }
  })

  it('les syllabes à 2 lettres sont prononcées comme des mots (pas épelées)', () => {
    for (const syl of ['lo', 'mo', 'ro', 'to', 'lé', 'dan', 'cha', 'gro', 'pla']) expect(sayable(syl)).not.toBe(syl)
  })

  it("débutant complet : s'arrête après 2 erreurs sur les lettres", () => {
    const { st, asked } = run(() => false)
    expect(asked).toHaveLength(2)
    expect(st.known).toEqual([])
    expect(firstNode(st)).toBe('d-a')
  })

  it('connaît les lettres mais pas les syllabes : commence aux premières syllabes', () => {
    const { st, stages } = run((_, s) => s === 'voyelles')
    expect([...stages]).toEqual(['voyelles', 'syllabes'])
    expect(firstNode(st)).toBe('d-l')
  })

  it('lettres + syllabes simples, sans ch/ou/on/oi : palier syllabes écourté, départ sur ch', () => {
    const { st, asked, stages } = run((_, s) => s === 'voyelles' || s === 'syllabes')
    expect([...stages]).toEqual(['voyelles', 'syllabes', 'sons'])
    expect(asked.length).toBeLessThanOrEqual(6 + 6 + 3)
    expect(st.known).toEqual(expect.arrayContaining(['a', 'e', 'l', 'm', 'p', 'g', 'k']))
    expect(firstNode(st)).toBe('d-ch')
  })

  it('reconnaît ch et ou mais pas les autres : confirme en syllabe puis s’arrête', () => {
    const { st, stages } = run((item, s) => s === 'voyelles' || s === 'syllabes' || ['ch', 'ou'].includes(item))
    expect(stages.has('syllabes2')).toBe(true)
    expect(stages.has('groupes')).toBe(false)
    expect(st.known).toEqual(expect.arrayContaining(['ch', 'ou']))
    expect(firstNode(st)).toBe('d-on')
  })

  it('lecteur confirmé : va jusqu’aux mots', () => {
    const { st, stages, asked } = run(() => true)
    expect([...stages]).toEqual(STAGES.map((s) => s.id))
    expect(asked.length).toBeLessThanOrEqual(35)
    expect(st.known).toEqual(expect.arrayContaining(['cl', 'ien', 'ch', 'ai']))
    expect(firstNode(st)).toBe('s-' + NODES.find((n) => n.kind === 'story')!.storyId)
  })
})
