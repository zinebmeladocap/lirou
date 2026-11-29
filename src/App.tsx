import { useEffect, useState } from 'react'
import { NODES, type LessonNode } from './data/curriculum'
import { buildDailyReview, buildLesson, type Ex } from './engine/generator'
import { prefs, setRate, stopSpeaking } from './audio/tts'
import { setSfx } from './audio/sfx'
import { addTime, completeLesson, selectProfile, today, useProfile, type Summary } from './store/store'
import { PathScreen, TopBar } from './screens/PathScreen'
import { AlbumScreen, ProfilesScreen, ShopScreen, TrophiesScreen } from './screens/Screens'
import { ParentArea } from './screens/ParentArea'
import { LessonScreen } from './screens/LessonScreen'
import { ResultScreen } from './screens/ResultScreen'
import { PlacementScreen } from './screens/PlacementScreen'

type Tab = 'path' | 'trophies' | 'album' | 'shop' | 'parents'
type View = { kind: 'home' } | { kind: 'placement' } | { kind: 'lesson'; title: string; nodeId: string | null; exercises: Ex[] } | { kind: 'result'; summary: Summary }

const TABS: [Tab, string, string][] = [
  ['path', '🏠', 'Parcours'],
  ['trophies', '🏆', 'Trophées'],
  ['album', '📒', 'Album'],
  ['shop', '🛍️', 'Boutique'],
  ['parents', '👨‍👩‍👧', 'Parents'],
]

export default function App() {
  const p = useProfile()
  const [tab, setTab] = useState<Tab>('path')
  const [view, setView] = useState<View>({ kind: 'home' })

  useEffect(() => {
    if (!p) return
    prefs.prompts = p.settings.readInstructions
    setRate(p.settings.rate)
    setSfx(p.settings.sfx)
  }, [p])

  if (!p) return <ProfilesScreen onCreated={() => setTab('path')} />

  const start = (n: LessonNode) => setView({ kind: 'lesson', title: n.title, nodeId: n.id, exercises: buildLesson(n, p.mastery, today()) })
  const review = () => {
    const done = new Set(NODES.filter((n) => p.completed[n.id]).map((n) => n.id))
    setView({ kind: 'lesson', title: 'Révision express', nodeId: null, exercises: buildDailyReview(done, p.mastery, today()) })
  }

  if (view.kind === 'placement' || (view.kind === 'home' && p.placement === undefined))
    return (
      <div className="app lesson-mode">
        <PlacementScreen
          key={p.id}
          p={p}
          onBegin={() => setView({ kind: 'placement' })}
          onDone={() => {
            stopSpeaking(true)
            setTab('path')
            setView({ kind: 'home' })
          }}
        />
      </div>
    )

  if (view.kind === 'lesson')
    return (
      <div className="app lesson-mode">
        <LessonScreen
          key={view.nodeId ?? 'review'}
          title={view.title}
          exercises={view.exercises}
          nodeId={view.nodeId}
          accessory={p.equipped}
          onQuit={(sec) => {
            stopSpeaking(true)
            addTime(p.id, sec)
            setView({ kind: 'home' })
          }}
          onFinish={(r) => setView({ kind: 'result', summary: completeLesson(p.id, r) })}
        />
      </div>
    )

  if (view.kind === 'result')
    return (
      <div className="app lesson-mode">
        <ResultScreen
          s={view.summary}
          accessory={p.equipped}
          name={p.name}
          onDone={() => {
            stopSpeaking(true)
            setTab('path')
            setView({ kind: 'home' })
          }}
        />
      </div>
    )

  return (
    <div className="app">
      <TopBar p={p} onProfile={() => selectProfile(null)} />
      <main className="main">
        {tab === 'path' && <PathScreen p={p} onStart={start} onReview={review} />}
        {tab === 'trophies' && <TrophiesScreen p={p} />}
        {tab === 'album' && <AlbumScreen p={p} />}
        {tab === 'shop' && <ShopScreen p={p} />}
        {tab === 'parents' && <ParentArea key={p.id} p={p} onPlacement={() => setView({ kind: 'placement' })} />}
      </main>
      <nav className="tabbar">
        {TABS.map(([id, icon, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            <span>{icon}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>
    </div>
  )
}
