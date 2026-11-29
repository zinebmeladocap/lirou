import { describe, expect, it } from 'vitest'
import { NODES } from '../data/curriculum'
import { buildDailyReview, buildLesson, isGraded } from './generator'

describe('buildLesson', () => {
  it('builds a lesson with graded exercises for every node of the path', () => {
    for (const node of NODES) {
      for (let run = 0; run < 3; run++) {
        const ex = buildLesson(node, {}, '2025-01-01')
        expect(ex.length, node.id).toBeGreaterThanOrEqual(6)
        expect(ex.filter(isGraded).length, node.id).toBeGreaterThanOrEqual(4)
        expect(new Set(ex.map((e) => e.key)).size, node.id).toBe(ex.length)
      }
    }
  })

  it('builds a daily review from completed lessons', () => {
    const done = new Set(NODES.slice(0, 20).map((n) => n.id))
    expect(buildDailyReview(done, {}, '2025-01-01').length).toBeGreaterThan(0)
  })
})
