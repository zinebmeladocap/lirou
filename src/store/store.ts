import { useSyncExternalStore } from 'react'
import { NODES, NODE_BY_ID, UNITS, XP_BY_KIND } from '../data/curriculum'
import { BADGES, SHOP, STICKERS } from '../data/rewards'
import { STORIES } from '../data/texts'
import { addDays, dayKey, diffDays } from '../engine/date'
import type { Mastery } from '../engine/generator'
import { placementCompletion } from '../engine/placement'

export interface Settings {
  dailyGoal: number
  /** nouvelles leçons maximum par jour (0 = illimité) */
  pace: number
  rate: number
  sfx: boolean
  readInstructions: boolean
  /** version des réglages (migration de la vitesse de voix) */
  v?: number
}

export interface DayStat {
  xp: number
  seconds: number
  lessons: number
  newLessons: number
  chest?: boolean
}

export interface NodeProgress {
  stars: number
  best: number
  times: number
  /** validée par le test de niveau */
  placed?: boolean
}

export interface Profile {
  id: string
  name: string
  avatar: string
  createdAt: string
  xp: number
  gems: number
  streak: number
  bestStreak: number
  lastDay: string | null
  freezes: number
  completed: Record<string, NodeProgress>
  mastery: Record<string, Mastery>
  days: Record<string, DayStat>
  stickers: string[]
  badges: string[]
  owned: string[]
  equipped: string | null
  settings: Settings
  /** test de niveau : passé (sons reconnus) ou ignoré ; absent = à proposer */
  placement?: { day: string; known: string[] } | 'skipped'
}

interface AppState {
  profiles: Profile[]
  activeId: string | null
}

const KEY = 'lirou:v1'

export const DEFAULT_SETTINGS: Settings = { dailyGoal: 20, pace: 1, rate: 1, sfx: true, readInstructions: true, v: 2 }

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as AppState
      const RATE_V2: Record<number, number> = { 0.7: 0.8, 0.85: 1, 1: 1.2 }
      s.profiles.forEach((p) => {
        if (!p.settings.v) p.settings = { ...p.settings, rate: RATE_V2[p.settings.rate] ?? 1, v: 2 }
        p.settings = { ...DEFAULT_SETTINGS, ...p.settings }
      })
      return s
    }
  } catch {
    /* stockage indisponible ou corrompu */
  }
  return { profiles: [], activeId: null }
}

let state: AppState = load()
const listeners = new Set<() => void>()

function commit(next: AppState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* quota dépassé : on garde l'état en mémoire */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state)
}

export function useProfile(): Profile | null {
  const s = useAppState()
  return s.profiles.find((p) => p.id === s.activeId) ?? null
}

function updateProfile(id: string, fn: (p: Profile) => Profile) {
  commit({ ...state, profiles: state.profiles.map((p) => (p.id === id ? fn(structuredClone(p)) : p)) })
}

// ---------- profils ----------
export function createProfile(name: string, avatar: string): Profile {
  const p: Profile = {
    id: Math.random().toString(36).slice(2, 10),
    name,
    avatar,
    createdAt: dayKey(),
    xp: 0,
    gems: 20,
    streak: 0,
    bestStreak: 0,
    lastDay: null,
    freezes: 0,
    completed: {},
    mastery: {},
    days: {},
    stickers: [],
    badges: [],
    owned: [],
    equipped: null,
    settings: { ...DEFAULT_SETTINGS },
  }
  commit({ profiles: [...state.profiles, p], activeId: p.id })
  return p
}

export const selectProfile = (id: string | null) => commit({ ...state, activeId: id })

export function deleteProfile(id: string) {
  commit({ profiles: state.profiles.filter((p) => p.id !== id), activeId: state.activeId === id ? null : state.activeId })
}

export function updateSettings(id: string, patch: Partial<Settings>) {
  updateProfile(id, (p) => ({ ...p, settings: { ...p.settings, ...patch } }))
}

// ---------- test de niveau ----------
export function skipPlacement(id: string) {
  updateProfile(id, (p) => ({ ...p, placement: p.placement ?? 'skipped' }))
}

/** Valide les séances maîtrisées et programme les sons connus en révision espacée (échelonnée). */
export function applyPlacement(id: string, known: string[]) {
  const t = today()
  updateProfile(id, (p) => {
    // Test refait : on retire les validations d'un ancien test (séances jamais jouées).
    for (const [nid, c] of Object.entries(p.completed)) if (c.placed && !c.times) delete p.completed[nid]
    for (const nid of placementCompletion(known)) p.completed[nid] ??= { stars: 0, best: 0, times: 0, placed: true }
    known.forEach((sid, i) => {
      p.mastery[sid] ??= { box: 1, due: addDays(t, 1 + (i % 6)), ok: 0, ko: 0 }
    })
    p.placement = { day: t, known }
    return p
  })
}

// ---------- dérivés ----------
export const today = () => dayKey()

export function dayStat(p: Profile, day = today()): DayStat {
  return p.days[day] ?? { xp: 0, seconds: 0, lessons: 0, newLessons: 0 }
}

/** Série affichée : remise à zéro si un jour a été manqué (sans gel disponible). */
export function currentStreak(p: Profile): number {
  if (!p.lastDay) return 0
  const gap = diffDays(p.lastDay, today())
  if (gap <= 1) return p.streak
  if (gap - 1 <= p.freezes) return p.streak
  return 0
}

export function nextNodeIndex(p: Profile): number {
  const i = NODES.findIndex((n) => !p.completed[n.id])
  return i === -1 ? NODES.length : i
}

export type NodeState = 'done' | 'current' | 'locked'

export function nodeState(p: Profile, index: number): NodeState {
  const node = NODES[index]
  if (p.completed[node.id]) return 'done'
  const next = nextNodeIndex(p)
  return index === next ? 'current' : 'locked'
}

export function dueSounds(p: Profile): string[] {
  const t = today()
  return Object.entries(p.mastery)
    .filter(([, m]) => m.due <= t)
    .map(([id]) => id)
}

// ---------- fin de leçon ----------
export interface LessonResult {
  nodeId: string | null
  correct: number
  total: number
  seconds: number
  maxCombo: number
  soundStats: Record<string, { ok: number; ko: number }>
}

export interface Summary {
  xp: number
  gems: number
  accuracy: number
  stars: number
  seconds: number
  sticker: { e: string; n: string } | null
  badges: string[]
  streak: number
  streakUp: boolean
  goalReached: boolean
  chestGems: number
}

const INTERVALS = [1, 2, 4, 7, 14, 30]

export function completeLesson(profileId: string, r: LessonResult): Summary {
  const t = today()
  let summary!: Summary
  updateProfile(profileId, (p) => {
    const node = r.nodeId ? NODE_BY_ID[r.nodeId] : null
    const accuracy = r.total ? r.correct / r.total : 1
    const stars = accuracy >= 0.95 ? 3 : accuracy >= 0.75 ? 2 : 1
    const firstTime = !!node && !p.completed[node.id]
    const xp = (node ? XP_BY_KIND[node.kind] : 10) + (accuracy === 1 ? 5 : 0) + (r.maxCombo >= 5 ? 3 : 0)
    let gems = 5 + stars * 2 + (accuracy === 1 ? 5 : 0)

    // série
    const prevStreak = currentStreak(p)
    let streakUp = false
    if (p.lastDay !== t) {
      const gap = p.lastDay ? diffDays(p.lastDay, t) : 1
      if (p.lastDay && gap > 1 && gap - 1 <= p.freezes) p.freezes -= gap - 1
      p.streak = prevStreak + 1
      p.lastDay = t
      streakUp = true
      p.bestStreak = Math.max(p.bestStreak, p.streak)
    }

    // journée
    const d = { ...dayStat(p, t) }
    const before = d.xp
    d.xp += xp
    d.seconds += r.seconds
    d.lessons += 1
    if (firstTime) d.newLessons += 1
    const goalReached = before < p.settings.dailyGoal && d.xp >= p.settings.dailyGoal
    let chestGems = 0
    if (goalReached && !d.chest) {
      d.chest = true
      chestGems = 15
      gems += chestGems
    }
    p.days[t] = d

    // progression du parcours
    if (node) {
      const prev = p.completed[node.id]
      p.completed[node.id] = {
        stars: Math.max(prev?.stars ?? 0, stars),
        best: Math.max(prev?.best ?? 0, accuracy),
        times: (prev?.times ?? 0) + 1,
      }
    }

    // répétition espacée (boîtes de Leitner)
    for (const [sid, st] of Object.entries(r.soundStats)) {
      const m = p.mastery[sid] ?? { box: 0, due: t, ok: 0, ko: 0 }
      const acc = st.ok / Math.max(1, st.ok + st.ko)
      m.ok += st.ok
      m.ko += st.ko
      m.box = acc >= 0.8 ? Math.min(INTERVALS.length - 1, m.box + 1) : Math.max(0, m.box - 1)
      m.due = addDays(t, INTERVALS[m.box])
      p.mastery[sid] = m
    }

    // autocollant
    let sticker: Summary['sticker'] = null
    if (firstTime || !node) {
      const missing = STICKERS.filter((s) => !p.stickers.includes(s.e))
      if (missing.length && (firstTime || Math.random() < 0.3)) {
        sticker = missing[Math.floor(Math.random() * missing.length)]
        p.stickers.push(sticker.e)
      }
    }

    p.xp += xp
    p.gems += gems

    // badges
    const has = (id: string) => p.badges.includes(id)
    const earn: string[] = []
    const check = (id: string, cond: boolean) => cond && !has(id) && earn.push(id)
    check('first', Object.keys(p.completed).length >= 1 || !!node)
    check('perfect', accuracy === 1 && r.total >= 5)
    check('combo10', r.maxCombo >= 10)
    check('streak3', p.streak >= 3)
    check('streak7', p.streak >= 7)
    check('streak30', p.streak >= 30)
    check('xp100', p.xp >= 100)
    check('xp500', p.xp >= 500)
    check('xp1000', p.xp >= 1000)
    check('stickers20', p.stickers.length >= 20)
    check('stories', STORIES.every((s) => p.completed[`s-${s.id}`]))
    for (const u of [0, 4, 8]) check(`unit-${u}`, UNITS[u].nodes.every((n) => p.completed[n.id]))
    check('diploma', NODES.every((n) => p.completed[n.id]))
    p.badges.push(...earn)

    summary = { xp, gems, accuracy, stars, seconds: r.seconds, sticker, badges: earn, streak: p.streak, streakUp, goalReached, chestGems }
    return p
  })
  return summary
}

/** Temps passé hors leçon complète (abandon) : on le comptabilise quand même. */
export function addTime(profileId: string, seconds: number) {
  updateProfile(profileId, (p) => {
    const t = today()
    p.days[t] = { ...dayStat(p, t), seconds: dayStat(p, t).seconds + seconds }
    return p
  })
}

// ---------- boutique ----------
export function buyItem(profileId: string, itemId: string): boolean {
  const item = SHOP.find((i) => i.id === itemId)!
  let ok = false
  updateProfile(profileId, (p) => {
    if (p.gems < item.price) return p
    if (item.kind === 'wear' && p.owned.includes(item.id)) return p
    if (item.kind === 'freeze' && p.freezes >= 2) return p
    ok = true
    p.gems -= item.price
    if (item.kind === 'freeze') p.freezes += 1
    else {
      p.owned.push(item.id)
      p.equipped = item.id
    }
    return p
  })
  return ok
}

export function equip(profileId: string, itemId: string | null) {
  updateProfile(profileId, (p) => ({ ...p, equipped: itemId }))
}

export const badgeById = (id: string) => BADGES.find((b) => b.id === id)
