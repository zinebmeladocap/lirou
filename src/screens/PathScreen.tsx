import { useEffect, useRef, useState } from 'react'
import { NODES, UNITS, type LessonNode } from '../data/curriculum'
import { SOUND_BY_ID, graphemeText } from '../data/sounds'
import { WORD_BY_TEXT } from '../engine/words'
import { Btn, Modal, ProgressBar, WordView } from '../components/ui'
import { Fox } from '../components/Fox'
import { speak, speakSeq } from '../audio/tts'
import { currentStreak, dayStat, dueSounds, nodeState, today, type Profile } from '../store/store'

const OFFSETS = [0, 52, 80, 52, 0, -52, -80, -52]

function nodeIcon(n: LessonNode) {
  switch (n.kind) {
    case 'discover':
      return graphemeText(SOUND_BY_ID[n.soundId!].graphemes[0] ?? 'br')
    case 'practice':
      return '📖'
    case 'review':
      return '🔁'
    case 'challenge':
      return '🏆'
    case 'story':
      return '📚'
  }
}

const KIND_LABEL: Record<LessonNode['kind'], string> = {
  discover: 'Découverte',
  practice: 'Entraînement',
  review: 'Révision',
  challenge: 'Défi',
  story: 'Histoire',
}

export function TopBar({ p, onProfile }: { p: Profile; onProfile: () => void }) {
  const streak = currentStreak(p)
  const doneToday = p.lastDay === today()
  const d = dayStat(p)
  const goal = Math.min(1, d.xp / p.settings.dailyGoal)
  return (
    <header className="topbar">
      <button className="topbar-avatar" onClick={onProfile} aria-label="Changer de profil">
        {p.avatar}
      </button>
      <div className={`topbar-item ${doneToday ? 'streak-on' : 'streak-off'}`} title="Série de jours">
        🔥 <b>{streak}</b>
      </div>
      <div className="topbar-item gems" title="Diamants">
        💎 <b>{p.gems}</b>
      </div>
      <div className="topbar-item goal" title="Objectif du jour">
        <svg viewBox="0 0 36 36" width="30" height="30">
          <circle cx="18" cy="18" r="15" fill="none" stroke="#e5e5e5" strokeWidth="5" />
          <circle cx="18" cy="18" r="15" fill="none" stroke="#ffc800" strokeWidth="5" strokeDasharray={`${goal * 94.2} 94.2`} strokeLinecap="round" transform="rotate(-90 18 18)" />
        </svg>
        <b>{d.xp}</b>
      </div>
    </header>
  )
}

export function PathScreen({ p, onStart, onReview }: { p: Profile; onStart: (n: LessonNode) => void; onReview: () => void }) {
  const [open, setOpen] = useState<LessonNode | null>(null)
  const [guide, setGuide] = useState<number | null>(null)
  const currentRef = useRef<HTMLDivElement>(null)
  const d = dayStat(p)
  const due = dueSounds(p)
  const anyDone = Object.keys(p.completed).length > 0

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [])

  return (
    <div className="path-screen">
      <div className="daily-card">
        <Fox size={64} mood={d.xp >= p.settings.dailyGoal ? 'happy' : 'idle'} accessory={p.equipped} />
        <div className="daily-info">
          <div className="daily-title">{d.xp >= p.settings.dailyGoal ? 'Objectif du jour atteint ! 🎉' : 'Objectif du jour'}</div>
          <ProgressBar value={d.xp / p.settings.dailyGoal} color="#ffc800" height={14} />
          <div className="daily-sub">
            {Math.min(d.xp, p.settings.dailyGoal)} / {p.settings.dailyGoal} XP {d.chest ? '· 🎁 ouvert' : '· 🎁'}
          </div>
        </div>
      </div>
      {anyDone && due.length >= 2 ? (
        <button className="review-card" onClick={onReview}>
          <span className="review-emoji">🧠</span>
          <span>
            <b>Révision express</b>
            <small>{due.length} sons à revoir aujourd’hui</small>
          </span>
          <span className="review-go">▶</span>
        </button>
      ) : null}

      {UNITS.map((u) => (
        <section key={u.index} className="unit">
          <div className="unit-banner" style={{ background: u.color, boxShadow: `0 4px 0 ${u.shadow}` }}>
            <div>
              <div className="unit-kicker">UNITÉ {u.index + 1}</div>
              <div className="unit-title">{u.title}</div>
              <div className="unit-sub">{u.subtitle}</div>
            </div>
            <button className="unit-guide" onClick={() => setGuide(u.index)} style={{ boxShadow: `0 3px 0 ${u.shadow}` }}>
              📘 Guide
            </button>
          </div>
          <div className="unit-nodes">
            {u.nodes.map((n, i) => {
              const st = nodeState(p, n.index)
              const prog = p.completed[n.id]
              const off = OFFSETS[i % OFFSETS.length]
              const isCur = st === 'current' || st === 'paced'
              return (
                <div key={n.id} className="node-wrap" style={{ transform: `translateX(${off}px)` }} ref={isCur ? currentRef : undefined}>
                  {isCur ? <div className={`node-bubble ${st === 'paced' ? 'paced' : ''}`}>{st === 'paced' ? 'Demain !' : 'Commencer'}</div> : null}
                  <button
                    className={`node node-${st} node-${n.kind}`}
                    style={st === 'done' || st === 'current' ? ({ '--c': u.color, '--s': u.shadow } as React.CSSProperties) : undefined}
                    onClick={() => setOpen(n)}
                    aria-label={n.title}
                  >
                    <span className="node-icon">{st === 'locked' ? (n.kind === 'challenge' ? '🏆' : '🔒') : nodeIcon(n)}</span>
                  </button>
                  {prog?.placed && !prog.times ? (
                    <div className="node-placed">✔ Acquis</div>
                  ) : prog ? (
                    <div className="node-stars">
                      {[1, 2, 3].map((k) => (
                        <span key={k} className={k <= prog.stars ? 'on' : ''}>
                          ★
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {isCur ? (
                    <div className="node-fox" style={{ left: off > 0 ? -130 : 110 }}>
                      <Fox size={90} mood={st === 'paced' ? 'sleep' : 'idle'} accessory={p.equipped} />
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </section>
      ))}
      <div className="path-end">🎓 Diplôme de lecteur</div>

      {open ? <NodeModal p={p} n={open} onClose={() => setOpen(null)} onStart={() => (setOpen(null), onStart(open))} /> : null}
      {guide !== null ? <GuideModal unit={guide} onClose={() => setGuide(null)} /> : null}
    </div>
  )
}

function NodeModal({ p, n, onClose, onStart }: { p: Profile; n: LessonNode; onClose: () => void; onStart: () => void }) {
  const st = nodeState(p, n.index)
  const u = UNITS[n.unit]
  const sound = n.soundId ? SOUND_BY_ID[n.soundId] : null
  return (
    <Modal onClose={onClose}>
      <div className="node-modal" style={{ '--c': u.color } as React.CSSProperties}>
        <div className="node-modal-kind">
          {KIND_LABEL[n.kind]} · Séance {n.index + 1} / {NODES.length}
        </div>
        <h3>{n.title}</h3>
        {sound ? <p className="muted">{sound.tip}</p> : null}
        {st === 'locked' ? (
          <>
            <p>🔒 Termine d’abord les leçons précédentes !</p>
            <Btn color="white" wide onClick={onClose}>
              OK
            </Btn>
          </>
        ) : st === 'paced' ? (
          <>
            <Fox size={90} mood="sleep" accessory={p.equipped} />
            <p>
              Tu as appris un nouveau son aujourd’hui. Le cerveau a besoin de dormir pour bien retenir ! <b>Reviens demain</b> pour la suite.
            </p>
            <p className="muted">En attendant, tu peux refaire une leçon déjà terminée ou faire une révision.</p>
            <Btn color="white" wide onClick={onClose}>
              D’accord
            </Btn>
          </>
        ) : (
          <Btn color="green" wide onClick={onStart}>
            {st === 'done' ? 'Refaire (+XP)' : 'Commencer'}
          </Btn>
        )}
      </div>
    </Modal>
  )
}

function GuideModal({ unit, onClose }: { unit: number; onClose: () => void }) {
  const u = UNITS[unit]
  return (
    <Modal onClose={onClose}>
      <h3>
        📘 Unité {unit + 1} : {u.title}
      </h3>
      <p className="muted">Touche un son pour l’écouter.</p>
      <div className="guide-list">
        {u.sounds.map((sid) => {
          const s = SOUND_BY_ID[sid]
          const w = WORD_BY_TEXT[s.key]
          return (
            <button key={sid} className="guide-item" onClick={() => void speakSeq([`${s.say}, comme dans ${w.text}`])}>
              <span className="guide-g">{s.label}</span>
              <span className="guide-w">
                <span className="emoji-md">{w.emoji}</span>
                <WordView word={w} size="md" />
              </span>
              <small>{s.tip}</small>
            </button>
          )
        })}
      </div>
      <Btn color="blue" wide onClick={() => (speak(''), onClose())}>
        Fermer
      </Btn>
    </Modal>
  )
}
