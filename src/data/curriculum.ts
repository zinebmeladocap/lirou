import { SOUND_BY_ID } from './sounds'
import { STORIES } from './texts'

export type NodeKind = 'discover' | 'practice' | 'review' | 'challenge' | 'story'

export interface LessonNode {
  id: string
  index: number
  unit: number
  kind: NodeKind
  soundId?: string
  storyId?: string
  title: string
}

export interface Unit {
  index: number
  title: string
  subtitle: string
  color: string
  shadow: string
  sounds: string[]
  stories?: string[]
  nodes: LessonNode[]
}

const UNIT_DEFS: Omit<Unit, 'index' | 'nodes'>[] = [
  { title: 'Les voyelles', subtitle: 'a · i · o · u · é · e', color: '#58cc02', shadow: '#58a700', sounds: ['a', 'i', 'o', 'u', 'é', 'e'] },
  { title: 'Mes premières syllabes', subtitle: 'l · r · m', color: '#ce82ff', shadow: '#a568cc', sounds: ['l', 'r', 'm'] },
  { title: 'Les sons qui soufflent', subtitle: 's · f · ch', color: '#00cd9c', shadow: '#00a47d', sounds: ['s', 'f', 'ch'] },
  { title: 'Les sons qui vibrent', subtitle: 'n · v · j', color: '#1cb0f6', shadow: '#1899d6', sounds: ['n', 'v', 'j'] },
  { title: 'Les sons qui explosent', subtitle: 'p · t · d', color: '#ff9600', shadow: '#cc7800', sounds: ['p', 't', 'd'] },
  { title: 'Encore des explosions', subtitle: 'b · c · g', color: '#ff4b4b', shadow: '#cc3c3c', sounds: ['b', 'k', 'g'] },
  { title: 'Deux lettres, un son', subtitle: 'ou · on · an', color: '#2b70c9', shadow: '#22599f', sounds: ['ou', 'on', 'an'] },
  { title: 'Le château du roi', subtitle: 'in · oi · è', color: '#ffc800', shadow: '#d9a800', sounds: ['in', 'oi', 'è'] },
  { title: 'Le bateau et le feu', subtitle: 'ai · eu · au', color: '#ff86d0', shadow: '#d96bb0', sounds: ['ai', 'eu', 'au'] },
  { title: 'Les sons collés', subtitle: 'br · z · s=z', color: '#58cc02', shadow: '#58a700', sounds: ['cl', 'z', 'sz'] },
  { title: 'Les lettres caméléons', subtitle: 'ce · ge · gu · qu', color: '#ce82ff', shadow: '#a568cc', sounds: ['cs', 'gj', 'guqu'] },
  { title: 'Les sons rigolos', subtitle: 'gn · ill · ph', color: '#00cd9c', shadow: '#00a47d', sounds: ['gn', 'ill', 'ph'] },
  { title: 'Les fins de mots', subtitle: 'er · x · y', color: '#1cb0f6', shadow: '#1899d6', sounds: ['er', 'x', 'yw'] },
  { title: 'Je sais lire !', subtitle: 'ien · histoires', color: '#ff9600', shadow: '#cc7800', sounds: ['ien'], stories: STORIES.map((s) => s.id) },
]

function buildUnits(): Unit[] {
  let index = 0
  return UNIT_DEFS.map((def, u) => {
    const nodes: LessonNode[] = []
    const push = (n: Omit<LessonNode, 'index' | 'unit'>) => nodes.push({ ...n, index: index++, unit: u })
    for (const sid of def.sounds) {
      const label = SOUND_BY_ID[sid].label
      push({ id: `d-${sid}`, kind: 'discover', soundId: sid, title: `Le son ${label}` })
      // Unité 1 : voyelles seules, pas encore de syllabes à lire.
      if (u > 0) push({ id: `p-${sid}`, kind: 'practice', soundId: sid, title: `Je lis avec ${label}` })
    }
    for (const st of def.stories ?? []) {
      const story = STORIES.find((s) => s.id === st)!
      push({ id: `s-${st}`, kind: 'story', storyId: st, title: story.title })
    }
    push({ id: `r-${u}`, kind: 'review', title: 'Révision' })
    push({ id: `c-${u}`, kind: 'challenge', title: u === UNIT_DEFS.length - 1 ? 'Grand diplôme' : 'Défi de l’unité' })
    return { ...def, index: u, nodes }
  })
}

export const UNITS: Unit[] = buildUnits()
export const NODES: LessonNode[] = UNITS.flatMap((u) => u.nodes)
export const NODE_BY_ID: Record<string, LessonNode> = Object.fromEntries(NODES.map((n) => [n.id, n]))

/** Ordre d'introduction des sons dans le parcours. */
export const SOUND_ORDER: string[] = UNITS.flatMap((u) => u.sounds)
export const soundRank = (id: string) => SOUND_ORDER.indexOf(id)

/** Sons connus lorsqu'on joue la leçon `node` (inclut le son découvert). */
export function knownSoundsAt(node: LessonNode): string[] {
  return NODES.filter((n) => n.kind === 'discover' && n.index <= node.index).map((n) => n.soundId!)
}

export const XP_BY_KIND: Record<NodeKind, number> = {
  discover: 10,
  practice: 10,
  review: 10,
  story: 15,
  challenge: 20,
}
