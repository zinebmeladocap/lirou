import { useEffect, useRef, useState } from 'react'
import type { Ex } from '../engine/generator'
import { speak, speakPrompt, speakSeq, stopSpeaking } from '../audio/tts'
import { sfx } from '../audio/sfx'
import { sayable } from '../audio/pronounce'
import { Fox } from '../components/Fox'
import { SpeakButton, WordView } from '../components/ui'
import { SOUND_BY_ID, graphemeText } from '../data/sounds'

export interface AnswerState {
  ready: boolean
  correct: boolean
  /** Bonne réponse à afficher/prononcer en cas d'erreur */
  answer?: string
  /** Réponse en un seul toucher : validée immédiatement, sans bouton « Vérifier » */
  submit?: boolean
}

export interface ExProps<K extends Ex['kind']> {
  ex: Extract<Ex, { kind: K }>
  locked: boolean
  onState: (s: AnswerState) => void
}

/** Délai sans action de l'enfant avant de relire la consigne. */
export const REPEAT_MS = 8000
const MAX_REPEATS = 2

/**
 * Lance `fn` à l'affichage de l'exercice. Si `repeat` est fourni, la consigne est
 * relue automatiquement quand l'enfant ne touche rien pendant REPEAT_MS (2 fois max).
 */
function useOnMount(fn: () => void, repeat?: () => void, locked = false) {
  const ref = useRef(fn)
  const rep = useRef(repeat)
  const lock = useRef(locked)
  useEffect(() => {
    rep.current = repeat
    lock.current = locked
  })
  useEffect(() => {
    const t = setTimeout(() => ref.current(), 250)
    let idle: ReturnType<typeof setTimeout> | undefined
    let count = 0
    const arm = () => {
      clearTimeout(idle)
      if (!rep.current || count >= MAX_REPEATS) return
      idle = setTimeout(() => {
        if (lock.current) return
        if (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking) return arm()
        count++
        rep.current?.()
        arm()
      }, REPEAT_MS)
    }
    arm()
    document.addEventListener('pointerdown', arm)
    return () => {
      clearTimeout(t)
      clearTimeout(idle)
      document.removeEventListener('pointerdown', arm)
      stopSpeaking()
    }
  }, [])
}

function Title({ children, onSpeak }: { children: string; onSpeak?: () => void }) {
  return (
    <h2 className="ex-title">
      {children}
      {onSpeak ? (
        <button className="ex-title-speak" onClick={onSpeak} aria-label="Réécouter la consigne">
          🔊
        </button>
      ) : null}
    </h2>
  )
}

function Choice({ selected, onClick, children, locked, state, className = '' }: { selected: boolean; onClick: () => void; children: React.ReactNode; locked: boolean; state?: 'right' | 'wrong'; className?: string }) {
  return (
    <button
      className={`choice ${selected ? 'choice-sel' : ''} ${state ? `choice-${state}` : ''} ${className}`}
      disabled={locked}
      onClick={() => {
        sfx.tap()
        onClick()
      }}
    >
      {children}
    </button>
  )
}

const allGraphemes = (soundId: string) => [...new Set(SOUND_BY_ID[soundId].graphemes.map(graphemeText))]

// ---------------------------------------------------------------------------
export function Intro({ ex, onState }: ExProps<'intro'>) {
  const { sound, word } = ex
  const play = () => speakSeq([`Le son ${sound.say} !`, sound.tip.replace(/[«»]/g, ''), `Comme dans ${word.text}.`])
  useOnMount(() => {
    onState({ ready: true, correct: true })
    play()
  })
  const gs = allGraphemes(sound.id)
  return (
    <div className="ex ex-intro">
      <div className="intro-badge">Nouveau son !</div>
      <div className="intro-card">
        <div className="intro-graphemes">
          {gs.length ? (
            gs.map((g) => (
              <span key={g} className="intro-g">
                {g}
              </span>
            ))
          ) : (
            <span className="intro-g">{sound.label}</span>
          )}
        </div>
        <SpeakButton big onClick={() => speak(sound.say)} label="Écouter le son" />
      </div>
      <div className="intro-bubble-row">
        <Fox size={110} mood="talk" />
        <div className="bubble">{sound.tip}</div>
      </div>
      <button className="intro-word" onClick={() => speak(word.text)}>
        <span className="emoji-xl">{word.emoji}</span>
        <WordView word={word} size="lg" />
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Fusion({ ex, onState }: ExProps<'fusion'>) {
  const [run, setRun] = useState(0)
  const sound = SOUND_BY_ID[ex.sounds[0]]
  const play = () => {
    setRun((r) => r + 1)
    void speakSeq([sound.say, sayable(ex.v), sayable(ex.syl)])
  }
  useOnMount(() => {
    onState({ ready: true, correct: true })
    void speakSeq(['On colle les sons !', sound.say, sayable(ex.v), sayable(ex.syl)])
    setRun(1)
  })
  return (
    <div className="ex ex-fusion">
      <Title>On colle les sons !</Title>
      <div className="fusion-stage" key={run}>
        <span className="fusion-c">{ex.c}</span>
        <span className="fusion-plus">+</span>
        <span className="fusion-v">{ex.v}</span>
        <span className="fusion-eq">=</span>
        <span className="fusion-res">{ex.syl}</span>
      </div>
      <p className="hint">
        <b>{ex.c}</b> et <b>{ex.v}</b> glissent l’un vers l’autre : <b>{ex.syl}</b> !
      </p>
      <SpeakButton big onClick={play} label="Rejouer" />
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Detect({ ex, locked, onState }: ExProps<'detect'>) {
  const [sel, setSel] = useState<boolean | null>(null)
  const question = `Est-ce que tu entends ${ex.sound.say}, dans ${ex.word.text} ?`
  const ask = () => void speak(question)
  useOnMount(ask, ask, locked)
  const choose = (v: boolean) => {
    setSel(v)
    onState({ ready: true, submit: true, correct: v === ex.answer, answer: ex.answer ? `Oui, on entend « ${ex.sound.label} » dans ${ex.word.text}` : `Non, pas de « ${ex.sound.label} » dans ${ex.word.text}` })
  }
  return (
    <div className="ex">
      <Title onSpeak={ask}>{`Entends-tu « ${ex.sound.label} » ?`}</Title>
      <button className="big-emoji-card" onClick={() => speak(ex.word.text)}>
        <span className="emoji-xxl">{ex.word.emoji}</span>
        <span className="speak-inline">🔊</span>
      </button>
      <div className="choices-row">
        <Choice selected={sel === true} locked={locked} onClick={() => choose(true)} className="choice-yes">
          👂 Oui
        </Choice>
        <Choice selected={sel === false} locked={locked} onClick={() => choose(false)} className="choice-no">
          🙉 Non
        </Choice>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Find({ ex, locked, onState }: ExProps<'find'>) {
  const [sel, setSel] = useState<string | null>(null)
  const ask = () => speakPrompt('Touche le son', ex.sound.say)
  useOnMount(ask, ask, locked)
  return (
    <div className="ex">
      <Title onSpeak={ask}>Touche le son que tu entends</Title>
      <SpeakButton big onClick={() => speak(ex.sound.say)} />
      <div className="choices-grid">
        {ex.options.map((o) => (
          <Choice
            key={o.id}
            selected={sel === o.id}
            locked={locked}
            className="choice-letter"
            onClick={() => {
              setSel(o.id)
              onState({ ready: true, submit: true, correct: o.id === ex.sound.id, answer: ex.sound.label })
            }}
          >
            {allGraphemes(o.id)[0] ?? o.label}
          </Choice>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Syllable({ ex, locked, onState }: ExProps<'syllable'>) {
  const [sel, setSel] = useState<string | null>(null)
  const ask = () => speakPrompt('Touche la syllabe', sayable(ex.answer))
  useOnMount(ask, ask, locked)
  return (
    <div className="ex">
      <Title onSpeak={ask}>Touche la syllabe que tu entends</Title>
      <div className="speak-pair">
        <SpeakButton big onClick={() => speak(sayable(ex.answer))} />
        <SpeakButton slow onClick={() => speak(sayable(ex.answer), { rate: 0.6 })} label="Écouter lentement" />
      </div>
      <div className="choices-grid">
        {ex.options.map((o) => (
          <Choice
            key={o}
            selected={sel === o}
            locked={locked}
            className="choice-letter"
            onClick={() => {
              setSel(o)
              onState({ ready: true, submit: true, correct: o === ex.answer, answer: ex.answer })
            }}
          >
            {o}
          </Choice>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Read({ ex, locked, onState }: ExProps<'read'>) {
  const [sel, setSel] = useState<string | null>(null)
  const prompt = 'Lis le mot, puis touche la bonne image.'
  useOnMount(() => speakPrompt(prompt), () => speakPrompt(prompt), locked)
  return (
    <div className="ex">
      <Title onSpeak={() => speakPrompt(prompt)}>Lis le mot et touche l’image</Title>
      <div className="read-word">
        <WordView word={ex.word} size="xl" />
        {ex.retry ? <SpeakButton slow onClick={() => speak(ex.word.text, { rate: 0.55 })} label="Aide" /> : null}
      </div>
      <div className="choices-grid">
        {ex.options.map((o) => (
          <Choice
            key={o.text}
            selected={sel === o.text}
            locked={locked}
            className="choice-emoji"
            onClick={() => {
              setSel(o.text)
              onState({ ready: true, submit: true, correct: o.text === ex.word.text, answer: `${ex.word.emoji} ${ex.word.text}` })
            }}
          >
            {o.emoji}
          </Choice>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Missing({ ex, locked, onState }: ExProps<'missing'>) {
  const [sel, setSel] = useState<string | null>(null)
  const answer = ex.word.graphemes[ex.gi].text
  const prompt = 'Qu’est-ce qui manque dans le mot'
  const ask = () => speakPrompt(prompt, ex.word.text)
  useOnMount(ask, ask, locked)
  return (
    <div className="ex">
      <Title onSpeak={ask}>Qu’est-ce qui manque ?</Title>
      <button className="big-emoji-card" onClick={() => speak(ex.word.text)}>
        <span className="emoji-xxl">{ex.word.emoji}</span>
        <span className="speak-inline">🔊</span>
      </button>
      <div className="read-word">
        <WordView word={ex.word} blank={ex.gi} filled={sel} size="xl" />
      </div>
      <div className="choices-grid">
        {ex.options.map((o) => (
          <Choice
            key={o}
            selected={sel === o}
            locked={locked}
            className="choice-letter"
            onClick={() => {
              setSel(o)
              onState({ ready: true, submit: true, correct: o === answer, answer: ex.word.text })
            }}
          >
            {o}
          </Choice>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Build({ ex, locked, onState }: ExProps<'build'>) {
  const [placed, setPlaced] = useState<number[]>([])
  const prompt = 'Construis le mot'
  useOnMount(() => speakPrompt(prompt, ex.word.text), () => speakPrompt(prompt, ex.word.text), locked)
  const update = (next: number[]) => {
    setPlaced(next)
    const text = next.map((i) => ex.tiles[i]).join('')
    onState({ ready: next.length > 0, correct: text === ex.word.text, answer: ex.word.text })
  }
  return (
    <div className="ex">
      <Title onSpeak={() => speakPrompt(prompt, ex.word.text)}>Construis le mot</Title>
      <button className="big-emoji-card" onClick={() => speak(ex.word.text)}>
        <span className="emoji-xxl">{ex.word.emoji}</span>
        <span className="speak-inline">🔊</span>
      </button>
      <div className="build-line">
        {placed.map((i) => (
          <button
            key={i}
            className="tile tile-placed"
            disabled={locked}
            onClick={() => {
              sfx.tap()
              update(placed.filter((x) => x !== i))
            }}
          >
            {ex.tiles[i]}
          </button>
        ))}
      </div>
      <div className="tile-bank">
        {ex.tiles.map((t, i) => (
          <button
            key={i}
            className={`tile ${placed.includes(i) ? 'tile-ghost' : ''}`}
            disabled={locked || placed.includes(i)}
            onClick={() => {
              sfx.pop()
              update([...placed, i])
            }}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function Pairs({ ex, locked, onState }: ExProps<'pairs'>) {
  const [right] = useState(() => [...ex.words].sort(() => Math.random() - 0.5))
  const [selWord, setSelWord] = useState<string | null>(null)
  const [selImg, setSelImg] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const mistakes = useRef(0)
  const prompt = 'Relie chaque mot à son image.'
  useOnMount(() => speakPrompt(prompt), () => speakPrompt(prompt), locked)

  const tryMatch = (w: string | null, img: string | null) => {
    if (!w || !img) return
    if (w === img) {
      sfx.correct()
      const next = [...done, w]
      setDone(next)
      if (next.length === ex.words.length) onState({ ready: true, submit: true, correct: mistakes.current <= 1 })
    } else {
      sfx.wrong()
      mistakes.current++
      setWrong([w, img])
      setTimeout(() => setWrong([]), 500)
    }
    setSelWord(null)
    setSelImg(null)
  }
  return (
    <div className="ex">
      <Title onSpeak={() => speakPrompt(prompt)}>Relie les paires</Title>
      <div className="pairs">
        <div className="pairs-col">
          {ex.words.map((w) => (
            <button
              key={w.text}
              disabled={locked || done.includes(w.text)}
              className={`pair-btn pair-word ${selWord === w.text ? 'pair-sel' : ''} ${done.includes(w.text) ? 'pair-done' : ''} ${wrong[0] === w.text ? 'pair-wrong' : ''}`}
              onClick={() => {
                sfx.tap()
                setSelWord(w.text)
                tryMatch(w.text, selImg)
              }}
            >
              <WordView word={w} size="md" />
            </button>
          ))}
        </div>
        <div className="pairs-col">
          {right.map((w) => (
            <button
              key={w.text}
              disabled={locked || done.includes(w.text)}
              className={`pair-btn pair-img ${selImg === w.text ? 'pair-sel' : ''} ${done.includes(w.text) ? 'pair-done' : ''} ${wrong[1] === w.text ? 'pair-wrong' : ''}`}
              onClick={() => {
                sfx.tap()
                setSelImg(w.text)
                tryMatch(selWord, w.text)
              }}
            >
              {w.emoji}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function SentenceEx({ ex, locked, onState }: ExProps<'sentence'>) {
  const [sel, setSel] = useState<string | null>(null)
  const prompt = 'Lis la phrase, puis touche la bonne image.'
  useOnMount(() => speakPrompt(prompt), () => speakPrompt(prompt), locked)
  return (
    <div className="ex">
      <Title onSpeak={() => speakPrompt(prompt)}>Lis la phrase</Title>
      <div className="sentence">
        <p>{ex.sentence.text}</p>
        {ex.retry ? <SpeakButton slow onClick={() => speak(ex.sentence.text, { rate: 0.6 })} label="Aide" /> : null}
      </div>
      <div className="choices-grid choices-1col">
        {ex.options.map((o) => (
          <Choice
            key={o}
            selected={sel === o}
            locked={locked}
            className="choice-emoji choice-wide"
            onClick={() => {
              setSel(o)
              onState({ ready: true, submit: true, correct: o === ex.sentence.options[0], answer: `${ex.sentence.options[0]}  ${ex.sentence.text}` })
            }}
          >
            {o}
          </Choice>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function StoryEx({ ex, onState }: ExProps<'story'>) {
  const prompt = 'Lis l’histoire. Touche le haut-parleur si tu as besoin d’aide.'
  useOnMount(() => {
    onState({ ready: true, correct: true })
    speakPrompt(prompt)
  })
  return (
    <div className="ex ex-story">
      <div className="story-cover">{ex.story.cover}</div>
      <h2 className="story-title">{ex.story.title}</h2>
      <div className="story-text">
        {ex.story.lines.map((l, i) => (
          <p key={i}>
            <span>{l}</span>
            <button className="line-speak" onClick={() => speak(l, { rate: 0.75 })} aria-label="Écouter la phrase">
              🔊
            </button>
          </p>
        ))}
      </div>
    </div>
  )
}

export function Question({ ex, locked, onState }: ExProps<'question'>) {
  const [sel, setSel] = useState<string | null>(null)
  useOnMount(() => speakPrompt(ex.q.q), () => speak(ex.q.q), locked)
  return (
    <div className="ex">
      <Title onSpeak={() => speak(ex.q.q)}>{ex.q.q}</Title>
      <div className="choices-grid">
        {ex.options.map((o) => (
          <Choice
            key={o}
            selected={sel === o}
            locked={locked}
            className="choice-emoji"
            onClick={() => {
              setSel(o)
              onState({ ready: true, submit: true, correct: o === ex.q.options[0], answer: ex.q.options[0] })
            }}
          >
            {o}
          </Choice>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
export function ExerciseView({ ex, locked, onState }: { ex: Ex; locked: boolean; onState: (s: AnswerState) => void }) {
  const p = { locked, onState }
  switch (ex.kind) {
    case 'intro':
      return <Intro ex={ex} {...p} />
    case 'fusion':
      return <Fusion ex={ex} {...p} />
    case 'detect':
      return <Detect ex={ex} {...p} />
    case 'find':
      return <Find ex={ex} {...p} />
    case 'syllable':
      return <Syllable ex={ex} {...p} />
    case 'read':
      return <Read ex={ex} {...p} />
    case 'missing':
      return <Missing ex={ex} {...p} />
    case 'build':
      return <Build ex={ex} {...p} />
    case 'pairs':
      return <Pairs ex={ex} {...p} />
    case 'sentence':
      return <SentenceEx ex={ex} {...p} />
    case 'story':
      return <StoryEx ex={ex} {...p} />
    case 'question':
      return <Question ex={ex} {...p} />
  }
}
