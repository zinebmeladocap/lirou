import { useMemo, useState } from 'react'
import { NODES, UNITS } from '../data/curriculum'
import { SOUND_BY_ID } from '../data/sounds'
import { Btn, Modal } from '../components/ui'
import { hasFrenchVoice, speak, ttsSupported } from '../audio/tts'
import { addDays } from '../engine/date'
import { currentStreak, dayStat, deleteProfile, today, updateSettings, type Profile, type Settings } from '../store/store'

function Gate({ onPass }: { onPass: () => void }) {
  const [a] = useState(() => 3 + Math.floor(Math.random() * 7))
  const [b] = useState(() => 3 + Math.floor(Math.random() * 7))
  const [v, setV] = useState('')
  const [err, setErr] = useState(false)
  return (
    <div className="page gate">
      <h1 className="page-title">👨‍👩‍👧 Espace parents</h1>
      <p className="center">Pour entrer, résous ce calcul :</p>
      <div className="gate-q">
        {a} × {b} = ?
      </div>
      <input
        className={`name-input ${err ? 'shake' : ''}`}
        inputMode="numeric"
        value={v}
        onChange={(e) => (setV(e.target.value.replace(/\D/g, '')), setErr(false))}
        placeholder="Réponse"
      />
      <Btn color="blue" wide disabled={!v} onClick={() => (Number(v) === a * b ? onPass() : (setErr(true), setV('')))}>
        Entrer
      </Btn>
    </div>
  )
}

function Choice<T extends string | number | boolean>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="choice-set">
      {options.map(([v, l]) => (
        <button key={String(v)} className={v === value ? 'sel' : ''} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  )
}

export function ParentArea({ p, onPlacement }: { p: Profile; onPlacement: () => void }) {
  const [ok, setOk] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const t = today()
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)), [t])
  if (!ok) return <Gate onPass={() => setOk(true)} />

  const set = (patch: Partial<Settings>) => updateSettings(p.id, patch)
  const done = Object.keys(p.completed).length
  const placedCount = Object.values(p.completed).filter((c) => c.placed).length
  const minutes = week.map((d) => Math.round(dayStat(p, d).seconds / 60))
  const maxMin = Math.max(10, ...minutes)
  const totalMin = Math.round(Object.values(p.days).reduce((s, d) => s + d.seconds, 0) / 60)
  const learned = Object.entries(p.mastery)
  const weak = learned.filter(([, m]) => m.box <= 1 && m.ko > 0).map(([id]) => id)
  const pace = p.settings.pace || 1
  const DAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

  let cumul = 0
  const plan = UNITS.map((u) => {
    const from = Math.floor(cumul / (pace * 5)) + 1
    const todo = u.nodes.filter((n) => !p.completed[n.id]?.placed).length
    cumul += todo
    const to = Math.max(from, Math.ceil(cumul / (pace * 5)))
    const placed = todo === 0
    const finished = u.nodes.every((n) => p.completed[n.id])
    const started = u.nodes.some((n) => p.completed[n.id])
    return { u, from, to, finished, started, placed }
  })

  return (
    <div className="page parent">
      <h1 className="page-title">👨‍👩‍👧 Suivi de {p.name}</h1>

      <section className="card">
        <h2>📊 Progression</h2>
        <div className="trophy-stats">
          <div>
            <b>{done}/{NODES.length}</b>
            <small>séances</small>
          </div>
          <div>
            <b>🔥 {currentStreak(p)}</b>
            <small>jours de suite</small>
          </div>
          <div>
            <b>⏱️ {totalMin}</b>
            <small>minutes au total</small>
          </div>
        </div>
        <div className="bar-chart" aria-label="Minutes par jour, 7 derniers jours">
          {week.map((d, i) => (
            <div key={d} className="bar-col">
              <span className="bar-val">{minutes[i] || ''}</span>
              <div className="bar" style={{ height: `${(minutes[i] / maxMin) * 100}%` }} />
              <small>{DAYS[new Date(d + 'T12:00').getDay()]}</small>
            </div>
          ))}
        </div>
        <p className="muted small">Minutes de lecture par jour (7 derniers jours). Idéal : 10 à 15 minutes, tous les jours.</p>
      </section>

      <section className="card">
        <h2>🔤 Maîtrise des sons</h2>
        {learned.length === 0 ? (
          <p className="muted">Aucun son étudié pour l’instant.</p>
        ) : (
          <div className="mastery-grid">
            {learned.map(([id, m]) => (
              <button key={id} className={`mastery m${Math.min(m.box, 5)}`} onClick={() => speak(SOUND_BY_ID[id]?.say ?? id)} title={`${m.ok} réussites, ${m.ko} erreurs`}>
                {SOUND_BY_ID[id]?.label ?? id}
              </button>
            ))}
          </div>
        )}
        <p className="muted small">Couleur : du rouge (fragile) au vert foncé (bien ancré en mémoire). Les sons fragiles reviennent plus souvent en révision.</p>
        {weak.length ? (
          <p>
            <b>À retravailler :</b> {weak.map((w) => SOUND_BY_ID[w]?.label ?? w).join(', ')}
          </p>
        ) : null}
      </section>

      <section className="card">
        <h2>⚙️ Réglages</h2>
        <label>Objectif quotidien</label>
        <Choice value={p.settings.dailyGoal} onChange={(v) => set({ dailyGoal: v })} options={[[10, 'Tranquille 10 XP'], [20, 'Normal 20 XP'], [30, 'Intense 30 XP']]} />
        <label>Rythme visé (sert uniquement à estimer le plan)</label>
        <Choice value={pace} onChange={(v) => set({ pace: v })} options={[[1, '1 séance / jour'], [2, '2 séances / jour'], [3, '3 séances / jour']]} />
        <p className="muted small">Aucun blocage : l’enfant peut enchaîner autant de séances qu’il le souhaite, quand il le souhaite.</p>
        <label>Vitesse de la voix</label>
        <Choice value={p.settings.rate} onChange={(v) => (set({ rate: v }), setTimeout(() => speak('Bonjour, je suis Lirou !'), 50))} options={[[0.8, 'Lente'], [1, 'Normale'], [1.2, 'Rapide']]} />
        <label>Effets sonores</label>
        <Choice value={p.settings.sfx} onChange={(v) => set({ sfx: v })} options={[[true, 'Oui'], [false, 'Non']]} />
        <label>Lire les consignes à voix haute</label>
        <Choice value={p.settings.readInstructions} onChange={(v) => set({ readInstructions: v })} options={[[true, 'Oui'], [false, 'Non']]} />
        {!ttsSupported() ? (
          <p className="warn">⚠️ Ce navigateur ne permet pas la synthèse vocale. Utilisez Chrome, Edge ou Safari récent.</p>
        ) : !hasFrenchVoice() ? (
          <p className="warn">⚠️ Aucune voix française détectée. Installez une voix française dans les réglages de l’appareil (Langue et région / Synthèse vocale).</p>
        ) : null}
      </section>

      <section className="card">
        <h2>🗺️ Plan d’apprentissage</h2>
        <p className="muted small">
          Méthode syllabique (phonique synthétique) suivant la progression recommandée par le Conseil scientifique de l’Éducation nationale. À {pace}{' '}
          séance{pace > 1 ? 's' : ''} de 10–15 min par jour, 5 jours/semaine ≈ {Math.ceil((NODES.length - placedCount) / (pace * 5))} semaines
          {placedCount ? ' (hors séances validées par le test)' : ''}.
        </p>
        <ol className="plan">
          {plan.map(({ u, from, to, finished, started, placed }) => (
            <li key={u.index} className={finished ? 'done' : started ? 'cur' : ''}>
              <span className="plan-dot" style={{ background: u.color }}>
                {finished ? '✓' : u.index + 1}
              </span>
              <span>
                <b>{u.title}</b> <small className="muted">({u.subtitle})</small>
                <br />
                <small className="muted">
                  {placed ? (
                    'Déjà acquise (test de niveau)'
                  ) : (
                    <>
                      Semaine{from === to ? '' : 's'} {from}
                      {from === to ? '' : `–${to}`} · {u.nodes.length} séances
                    </>
                  )}
                </small>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2>💡 Conseils</h2>
        <ul className="tips">
          <li>Peu mais souvent : 10 à 15 minutes chaque jour valent mieux qu’une heure le week-end.</li>
          <li>Restez à côté de votre enfant, encouragez l’effort plutôt que le résultat.</li>
          <li>Faites lire à voix haute : l’enfant doit dire les sons, puis la syllabe, puis le mot.</li>
          <li>Prononcez les consonnes sans ajouter « eu » : « fff », « sss », « mmm ».</li>
          <li>Hors écran, lisez ensemble des livres adaptés aux sons déjà appris.</li>
          <li>Une erreur n’est pas grave : l’application fait revenir automatiquement les sons fragiles.</li>
        </ul>
      </section>

      <section className="card">
        <h2>🎯 Test de niveau</h2>
        <p className="muted small">
          {typeof p.placement === 'object'
            ? `Passé le ${new Date(p.placement.day + 'T12:00').toLocaleDateString('fr-FR')} : ${p.placement.known.length} sons déjà connus, ${placedCount} séances validées d’office.`
            : 'Pas encore passé. Le test repère les sons que votre enfant sait déjà lire et saute les séances correspondantes.'}
        </p>
        <Btn color="purple" onClick={onPlacement}>
          {typeof p.placement === 'object' ? 'Refaire le test' : 'Faire le test'}
        </Btn>
      </section>

      <section className="card">
        <h2>🗑️ Profil</h2>
        <Btn color="red" onClick={() => setConfirmDel(true)}>
          Supprimer le profil de {p.name}
        </Btn>
      </section>

      {confirmDel ? (
        <Modal onClose={() => setConfirmDel(false)}>
          <h3>Supprimer {p.name} ?</h3>
          <p>Toute la progression sera perdue définitivement.</p>
          <div className="row">
            <Btn color="white" onClick={() => setConfirmDel(false)}>
              Annuler
            </Btn>
            <Btn color="red" onClick={() => deleteProfile(p.id)}>
              Supprimer
            </Btn>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
