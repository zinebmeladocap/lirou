import { useEffect, useMemo, useRef, useState } from 'react'
import { isGraded, type Ex } from '../engine/generator'
import { ExerciseView, type AnswerState } from '../exercises/Exercises'
import { Btn, Modal, ProgressBar } from '../components/ui'
import { Fox } from '../components/Fox'
import { sfx } from '../audio/sfx'
import { speak, stopSpeaking } from '../audio/tts'
import type { LessonResult } from '../store/store'

/** Exercices validés dès le toucher : pas de bouton « Vérifier ». */
const ONE_TAP = new Set<Ex['kind']>(['detect', 'find', 'syllable', 'read', 'missing', 'pairs', 'sentence', 'question'])

const PRAISE = ['Bravo !', 'Super !', 'Génial !', 'Excellent !', 'Parfait !', 'Trop fort !', 'Bien joué !', 'Magnifique !']
const ENCOURAGE = ['Presque !', 'Pas grave, on réessaie plus tard !', 'Oups ! Regarde bien :']

interface Props {
  title: string
  exercises: Ex[]
  nodeId: string | null
  accessory: string | null
  onQuit: (seconds: number) => void
  onFinish: (r: LessonResult) => void
}

export function LessonScreen({ exercises, nodeId, accessory, onQuit, onFinish }: Props) {
  const [queue, setQueue] = useState<Ex[]>(exercises)
  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState<AnswerState>({ ready: false, correct: false })
  const [checked, setChecked] = useState<null | { correct: boolean; msg: string; answer?: string }>(null)
  const [combo, setCombo] = useState(0)
  const [comboFlash, setComboFlash] = useState(0)
  const [done, setDone] = useState(0)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const stats = useRef({ correct: 0, total: 0, maxCombo: 0, sounds: {} as LessonResult['soundStats'] })
  const start = useRef(Date.now())
  const initial = useMemo(() => exercises.length, [exercises])

  const ex = queue[idx]
  const graded = isGraded(ex)

  const check = (a: AnswerState = answer) => {
    if (!graded) return next()
    if (checked) return
    const ok = a.correct
    if (!ex.retry) {
      stats.current.total++
      if (ok) stats.current.correct++
      for (const s of ex.sounds) {
        const st = (stats.current.sounds[s] ??= { ok: 0, ko: 0 })
        if (ok) st.ok++
        else st.ko++
      }
    }
    if (ok) {
      sfx.correct()
      const c = combo + 1
      setCombo(c)
      stats.current.maxCombo = Math.max(stats.current.maxCombo, c)
      if (c >= 3 && c % 3 === 0) {
        setComboFlash(c)
        setTimeout(() => sfx.combo(), 250)
        setTimeout(() => setComboFlash(0), 1400)
      }
      const msg = PRAISE[Math.floor(Math.random() * PRAISE.length)]
      void speak(msg)
      setChecked({ correct: true, msg })
    } else {
      sfx.wrong()
      setCombo(0)
      const msg = ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)]
      if (a.answer) void speak(a.answer.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ''))
      setChecked({ correct: false, msg, answer: a.answer })
      // L'exercice raté revient à la fin de la leçon (une fois).
      if (!ex.retry) setQueue((q) => [...q, { ...ex, key: `${ex.key}-r`, retry: true }])
    }
  }

  const next = () => {
    stopSpeaking()
    const counted = !graded || checked?.correct || ex.retry
    const newDone = done + (counted ? 1 : 0)
    setDone(newDone)
    if (idx + 1 >= queue.length) {
      onFinish({
        nodeId,
        correct: stats.current.correct,
        total: stats.current.total,
        seconds: Math.round((Date.now() - start.current) / 1000),
        maxCombo: stats.current.maxCombo,
        soundStats: stats.current.sounds,
      })
      return
    }
    setIdx(idx + 1)
    setChecked(null)
    setAnswer({ ready: false, correct: false })
  }

  const onAnswer = (a: AnswerState) => {
    setAnswer(a)
    if (a.submit) check(a)
  }

  // Bonne réponse : on enchaîne tout seul après les félicitations (le bouton reste disponible).
  const nextRef = useRef(next)
  nextRef.current = next
  useEffect(() => {
    if (!checked?.correct) return
    const t = setTimeout(() => nextRef.current(), 1300)
    return () => clearTimeout(t)
  }, [checked])

  return (
    <div className="lesson">
      <header className="lesson-top">
        <button className="icon-btn" onClick={() => setConfirmQuit(true)} aria-label="Quitter">
          ✕
        </button>
        <ProgressBar value={done / initial} />
        <div className={`combo ${combo >= 2 ? 'combo-on' : ''}`}>🔥 {combo}</div>
      </header>

      {comboFlash ? (
        <div className="combo-flash" key={comboFlash}>
          {comboFlash} d’affilée ! 🔥
        </div>
      ) : null}

      <main className="lesson-body">
        <ExerciseView key={ex.key} ex={ex} locked={!!checked} onState={onAnswer} />
      </main>

      <footer className={`lesson-foot ${checked ? (checked.correct ? 'foot-ok' : 'foot-ko') : ''}`}>
        {checked ? (
          <div className="feedback">
            <div className="feedback-msg">
              <Fox size={64} mood={checked.correct ? 'happy' : 'sad'} accessory={accessory} />
              <div>
                <div className="feedback-title">{checked.correct ? `✔ ${checked.msg}` : `✘ ${checked.msg}`}</div>
                {!checked.correct && checked.answer ? <div className="feedback-answer">Réponse : {checked.answer}</div> : null}
              </div>
            </div>
            <Btn color={checked.correct ? 'green' : 'red'} wide onClick={next}>
              Continuer
            </Btn>
          </div>
        ) : ONE_TAP.has(ex.kind) ? (
          <div className="foot-spacer" />
        ) : (
          <Btn color="green" wide disabled={graded && !answer.ready} onClick={() => check()}>
            {graded ? 'Vérifier' : 'Continuer'}
          </Btn>
        )}
      </footer>

      {confirmQuit ? (
        <Modal onClose={() => setConfirmQuit(false)}>
          <div className="center">
            <Fox size={110} mood="sad" accessory={accessory} />
            <h3>Tu veux vraiment arrêter ?</h3>
            <p>Si tu pars maintenant, tu perdras ta progression dans cette leçon.</p>
            <Btn color="blue" wide onClick={() => setConfirmQuit(false)}>
              Je continue !
            </Btn>
            <button
              className="link-btn danger"
              onClick={() => {
                stopSpeaking()
                onQuit(Math.round((Date.now() - start.current) / 1000))
              }}
            >
              Arrêter la leçon
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
