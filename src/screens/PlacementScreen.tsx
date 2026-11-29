import { useEffect, useMemo, useState } from 'react'
import { Fox } from '../components/Fox'
import { Btn, Confetti, ProgressBar } from '../components/ui'
import { ExerciseView, type AnswerState } from '../exercises/Exercises'
import { NODES } from '../data/curriculum'
import { SOUND_BY_ID } from '../data/sounds'
import { STAGES, answerPlacement, placementCompletion, placementProgress, placementQuestion, startPlacement } from '../engine/placement'
import { sfx } from '../audio/sfx'
import { speak, stopSpeaking } from '../audio/tts'
import { applyPlacement, selectProfile, skipPlacement, type Profile } from '../store/store'

interface Props {
  p: Profile
  /** le test démarre (l'écran doit rester affiché jusqu'au bout) */
  onBegin: () => void
  onDone: () => void
}

export function PlacementScreen({ p, onBegin, onDone }: Props) {
  const [step, setStep] = useState<'intro' | 'test' | 'end'>('intro')
  const [st, setSt] = useState(startPlacement)
  const [locked, setLocked] = useState(false)
  const ex = useMemo(() => placementQuestion(st), [st])
  const stage = STAGES[st.stage]

  useEffect(() => {
    if (step !== 'intro') return
    // on laisse finir la phrase de l'écran précédent (« Super, Lina ! »)
    let t: ReturnType<typeof setTimeout>
    const started = Date.now()
    const go = () => {
      if (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking && Date.now() - started < 4000) t = setTimeout(go, 200)
      else void speak(`Bonjour ${p.name} ! Montre-moi ce que tu sais déjà lire. Si tu ne sais pas, ce n’est pas grave : touche « Je ne sais pas ».`)
    }
    t = setTimeout(go, 400)
    return () => clearTimeout(t)
  }, [step, p.name])

  const record = (ok: boolean) => {
    if (locked) return
    setLocked(true)
    stopSpeaking()
    sfx.pop()
    setTimeout(() => {
      const next = answerPlacement(st, ok)
      setSt(next)
      setLocked(false)
      if (next.cleared && !next.done) {
        sfx.correct()
        void speak(`Bravo ! Niveau suivant : ${STAGES[next.stage].title.toLowerCase()}. ${STAGES[next.stage].intro}`, { keep: true })
      }
      if (next.done) {
        applyPlacement(p.id, next.known)
        setStep('end')
        sfx.complete()
        void speak(
          next.known.length
            ? `Bravo ${p.name} ! Tu connais déjà ${next.known.length} son${next.known.length > 1 ? 's' : ''} !`
            : `Bravo ${p.name} ! On va tout apprendre ensemble !`,
          { keep: true },
        )
      }
    }, 250)
  }

  if (step === 'intro')
    return (
      <div className="onboard">
        <Fox size={150} mood="happy" accessory={p.equipped} />
        <h1 className="brand">Petit test de lecture</h1>
        <div className="bubble">
          Bonjour {p.name} ! Montre-moi ce que tu sais déjà lire, comme ça on ne refait pas ce que tu connais. Si tu ne sais pas, ce n’est pas grave : touche « Je ne sais pas ».
        </div>
        <ol className="placement-stages">
          {STAGES.map((s, i) => (
            <li key={s.id}>
              <b>{i + 1}</b> {s.title}
            </li>
          ))}
        </ol>
        <p className="muted small">
          Parents : 2 à 6 minutes. Laissez l’enfant répondre seul ; le test va du plus simple au plus difficile et s’arrête de lui-même dès que ça devient trop
          dur.
        </p>
        <Btn
          color="green"
          wide
          onClick={() => {
            onBegin()
            setStep('test')
          }}
        >
          Faire le test
        </Btn>
        <Btn
          color="white"
          wide
          onClick={() => {
            skipPlacement(p.id)
            onDone()
          }}
        >
          Commencer depuis le début
        </Btn>
        <button className="link-btn" onClick={() => selectProfile(null)}>
          ← Changer de profil
        </button>
      </div>
    )

  if (step === 'end') {
    const done = new Set(placementCompletion(st.known))
    const first = NODES.find((n) => !p.completed[n.id] && !done.has(n.id))
    return (
      <div className="result">
        <Confetti count={60} />
        <Fox size={160} mood="cheer" accessory={p.equipped} className="bounce-in" />
        <h1 className="result-title">Bravo {p.name} !</h1>
        {st.known.length ? (
          <>
            <p className="placement-sub">Tu sais déjà lire {st.known.length} son{st.known.length > 1 ? 's' : ''} :</p>
            <div className="mastery-grid placement-known">
              {st.known.map((s) => (
                <span key={s} className="mastery m4">
                  {SOUND_BY_ID[s].label}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="placement-sub">On va tout apprendre ensemble, pas à pas !</p>
        )}
        {first ? (
          <p className="placement-sub">
            On commence par : <b>{first.title}</b>
          </p>
        ) : null}
        <div className="result-foot">
          <Btn color="green" wide onClick={onDone}>
            Voir mon parcours
          </Btn>
        </div>
      </div>
    )
  }

  if (st.cleared)
    return (
      <div className="result">
        <Fox size={150} mood="cheer" accessory={p.equipped} className="bounce-in" />
        <h1 className="result-title">Bravo !</h1>
        <div className="placement-levels">
          {STAGES.map((s, i) => (
            <span key={s.id} className={`placement-level ${i < st.stage ? 'ok' : i === st.stage ? 'cur' : ''}`}>
              {i < st.stage ? '★' : i + 1}
            </span>
          ))}
        </div>
        <p className="placement-sub">
          Niveau {st.stage + 1} : {stage.title}
        </p>
        <p className="muted">{stage.intro}</p>
        <div className="result-foot">
          <Btn
            color="green"
            wide
            onClick={() => {
              stopSpeaking()
              setSt({ ...st, cleared: false })
            }}
          >
            Continuer
          </Btn>
        </div>
      </div>
    )

  return (
    <div className="lesson">
      <header className="lesson-top">
        <button
          className="icon-btn"
          onClick={() => {
            stopSpeaking()
            skipPlacement(p.id)
            onDone()
          }}
          aria-label="Quitter le test"
        >
          ✕
        </button>
        <ProgressBar value={placementProgress(st)} color="#ce82ff" />
        <span className="placement-tag">NIVEAU {st.stage + 1}</span>
      </header>
      <main className="lesson-body">
        {ex ? <ExerciseView key={ex.key} ex={ex} locked={locked} onState={(a: AnswerState) => a.submit && record(a.correct)} /> : null}
      </main>
      <footer className="lesson-foot">
        <Btn color="white" wide disabled={locked} onClick={() => record(false)}>
          🤷 Je ne sais pas
        </Btn>
      </footer>
    </div>
  )
}
