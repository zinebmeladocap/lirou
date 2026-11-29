import { useEffect, useMemo, useState } from 'react'
import { Btn, Confetti } from '../components/ui'
import { Fox } from '../components/Fox'
import { sfx } from '../audio/sfx'
import { speak } from '../audio/tts'
import { badgeById, type Summary } from '../store/store'

type Step = 'stats' | 'sticker' | 'streak' | 'chest' | 'badges'

function fmt(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function ResultScreen({ s, accessory, name, onDone }: { s: Summary; accessory: string | null; name: string; onDone: () => void }) {
  const steps = useMemo<Step[]>(() => {
    const list: Step[] = ['stats']
    if (s.sticker) list.push('sticker')
    if (s.streakUp) list.push('streak')
    if (s.goalReached) list.push('chest')
    if (s.badges.length) list.push('badges')
    return list
  }, [s])
  const [i, setI] = useState(0)
  const step = steps[i]
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    if (step === 'stats') {
      sfx.complete()
      void speak(s.accuracy === 1 ? `Sans faute ! Bravo ${name} !` : `Leçon terminée ! Bravo ${name} !`)
    } else if (step === 'streak') {
      sfx.combo()
      void speak(`${s.streak} jour${s.streak > 1 ? 's' : ''} de suite ! Reviens demain pour continuer ta série !`)
    } else if (step === 'sticker') void speak('Tu as gagné un autocollant ! Touche la carte !')
    else if (step === 'chest') void speak('Objectif du jour atteint ! Ouvre ton coffre !')
    else if (step === 'badges') {
      sfx.coin()
      void speak('Nouveau trophée !')
    }
  }, [step, s, name])

  const next = () => {
    setOpened(false)
    if (i + 1 < steps.length) setI(i + 1)
    else onDone()
  }

  return (
    <div className="result">
      {step === 'stats' ? (
        <>
          <Confetti />
          <Fox size={170} mood="cheer" accessory={accessory} className="bounce-in" />
          <h1 className="result-title">{s.accuracy === 1 ? 'Sans faute !' : 'Leçon terminée !'}</h1>
          <div className="stars-row">
            {[1, 2, 3].map((n) => (
              <span key={n} className={`big-star ${n <= s.stars ? 'on' : ''}`} style={{ animationDelay: `${0.3 + n * 0.25}s` }}>
                ★
              </span>
            ))}
          </div>
          <div className="stat-cards">
            <div className="stat-card yellow">
              <div className="stat-head">TOTAL XP</div>
              <div className="stat-val">⚡ {s.xp}</div>
            </div>
            <div className="stat-card green">
              <div className="stat-head">{s.accuracy >= 0.9 ? 'IMPRESSIONNANT' : 'PRÉCISION'}</div>
              <div className="stat-val">🎯 {Math.round(s.accuracy * 100)}%</div>
            </div>
            <div className="stat-card blue">
              <div className="stat-head">RAPIDE</div>
              <div className="stat-val">⏱ {fmt(s.seconds)}</div>
            </div>
          </div>
          <div className="gems-won">+{s.gems - s.chestGems} 💎</div>
        </>
      ) : null}

      {step === 'sticker' && s.sticker ? (
        <>
          <h1 className="result-title">Un nouvel autocollant !</h1>
          <button
            className={`sticker-card ${opened ? 'flipped' : ''}`}
            onClick={() => {
              if (!opened) {
                sfx.coin()
                setOpened(true)
                void speak(s.sticker!.n)
              }
            }}
          >
            <div className="sticker-inner">
              <div className="sticker-front">❓</div>
              <div className="sticker-back">
                <span>{s.sticker.e}</span>
                <small>{s.sticker.n}</small>
              </div>
            </div>
          </button>
          {opened ? <Confetti count={50} /> : <p className="hint">Touche la carte pour la retourner !</p>}
        </>
      ) : null}

      {step === 'streak' ? (
        <>
          <div className="streak-flame">🔥</div>
          <div className="streak-num pop-in">{s.streak}</div>
          <h1 className="result-title orange">jour{s.streak > 1 ? 's' : ''} de suite !</h1>
          <div className="week-dots">
            {Array.from({ length: 7 }, (_, d) => (
              <span key={d} className={`week-dot ${d < Math.min(7, s.streak) ? 'on' : ''}`} style={{ animationDelay: `${d * 0.1}s` }}>
                {d < Math.min(7, s.streak) ? '✔' : ''}
              </span>
            ))}
          </div>
          <p className="hint">Reviens demain pour faire grandir ta flamme !</p>
        </>
      ) : null}

      {step === 'chest' ? (
        <>
          <h1 className="result-title">Objectif du jour atteint !</h1>
          <button
            className={`chest ${opened ? 'chest-open' : 'wiggle'}`}
            onClick={() => {
              if (!opened) {
                sfx.coin()
                setOpened(true)
              }
            }}
          >
            {opened ? '💎' : '🎁'}
          </button>
          {opened ? (
            <>
              <Confetti count={60} />
              <div className="gems-won pop-in">+{s.chestGems} 💎</div>
            </>
          ) : (
            <p className="hint">Touche le coffre !</p>
          )}
        </>
      ) : null}

      {step === 'badges' ? (
        <>
          <h1 className="result-title">Nouveau trophée !</h1>
          <div className="badge-list">
            {s.badges.map((b) => {
              const d = badgeById(b)!
              return (
                <div key={b} className="badge-big pop-in">
                  <span>{d.emoji}</span>
                  <b>{d.name}</b>
                  <small>{d.desc}</small>
                </div>
              )
            })}
          </div>
          <Confetti count={60} />
        </>
      ) : null}

      <div className="result-foot">
        <Btn color="green" wide onClick={next} disabled={(step === 'sticker' || step === 'chest') && !opened}>
          Continuer
        </Btn>
      </div>
    </div>
  )
}
