import { useState } from 'react'
import { AVATARS, BADGES, SHOP, STICKERS } from '../data/rewards'
import { Btn } from '../components/ui'
import { Fox } from '../components/Fox'
import { sfx } from '../audio/sfx'
import { speak } from '../audio/tts'
import { buyItem, createProfile, equip, selectProfile, useAppState, type Profile } from '../store/store'

export function ProfilesScreen({ onCreated }: { onCreated: () => void }) {
  const { profiles } = useAppState()
  const [creating, setCreating] = useState(profiles.length === 0)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])

  if (creating) {
    return (
      <div className="onboard">
        {step === 0 ? (
          <>
            <Fox size={200} mood="cheer" className="bounce-in" />
            <h1 className="brand">Lirou</h1>
            <p className="onboard-sub">Apprends à lire en t’amusant, 10 minutes par jour !</p>
            <Btn
              color="green"
              wide
              onClick={() => {
                void speak('Bonjour ! Je suis Lirou, le renard. Je vais t’apprendre à lire ! Comment tu t’appelles ?')
                setStep(1)
              }}
            >
              C’est parti !
            </Btn>
            {profiles.length ? (
              <button className="link-btn" onClick={() => setCreating(false)}>
                J’ai déjà un profil
              </button>
            ) : null}
          </>
        ) : (
          <>
            <div className="onboard-row">
              <Fox size={110} mood="talk" />
              <div className="bubble">Bonjour ! Je suis Lirou. Comment tu t’appelles ?</div>
            </div>
            <input className="name-input" value={name} maxLength={16} placeholder="Prénom de l’enfant" onChange={(e) => setName(e.target.value)} autoFocus />
            <p className="muted">Choisis ton animal :</p>
            <div className="avatar-grid">
              {AVATARS.map((a) => (
                <button
                  key={a}
                  className={`avatar-pick ${a === avatar ? 'sel' : ''}`}
                  onClick={() => {
                    sfx.tap()
                    setAvatar(a)
                  }}
                >
                  {a}
                </button>
              ))}
            </div>
            <Btn
              color="green"
              wide
              disabled={!name.trim()}
              onClick={() => {
                createProfile(name.trim(), avatar)
                void speak(`Super, ${name.trim()} ! On commence !`)
                onCreated()
              }}
            >
              Créer mon profil
            </Btn>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="onboard">
      <Fox size={140} mood="happy" />
      <h1 className="brand">Qui lit aujourd’hui ?</h1>
      <div className="profile-list">
        {profiles.map((p) => (
          <button
            key={p.id}
            className="profile-pick"
            onClick={() => {
              sfx.tap()
              selectProfile(p.id)
              void speak(`Bonjour ${p.name} !`)
            }}
          >
            <span className="profile-avatar">{p.avatar}</span>
            <b>{p.name}</b>
            <small>
              ⚡ {p.xp} XP · 🔥 {p.streak}
            </small>
          </button>
        ))}
        <button
          className="profile-pick add"
          onClick={() => {
            setCreating(true)
            setStep(1)
            setName('')
          }}
        >
          <span className="profile-avatar">＋</span>
          <b>Ajouter</b>
        </button>
      </div>
    </div>
  )
}

export function AlbumScreen({ p }: { p: Profile }) {
  return (
    <div className="page">
      <h1 className="page-title">📒 Mon album</h1>
      <p className="muted center">
        {p.stickers.length} / {STICKERS.length} autocollants · Termine des leçons pour en gagner !
      </p>
      <div className="album">
        {STICKERS.map((s) => {
          const have = p.stickers.includes(s.e)
          return (
            <button key={s.e} className={`album-slot ${have ? 'have' : ''}`} onClick={() => have && speak(s.n)} disabled={!have}>
              <span>{have ? s.e : '?'}</span>
              <small>{have ? s.n : ''}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function TrophiesScreen({ p }: { p: Profile }) {
  return (
    <div className="page">
      <h1 className="page-title">🏆 Mes trophées</h1>
      <div className="trophy-stats">
        <div>
          <b>⚡ {p.xp}</b>
          <small>XP total</small>
        </div>
        <div>
          <b>🔥 {p.bestStreak}</b>
          <small>Meilleure série</small>
        </div>
        <div>
          <b>📖 {Object.keys(p.completed).length}</b>
          <small>Leçons</small>
        </div>
      </div>
      <div className="trophies">
        {BADGES.map((b) => {
          const have = p.badges.includes(b.id)
          return (
            <div key={b.id} className={`trophy ${have ? 'have' : ''}`}>
              <span className="trophy-emoji">{have ? b.emoji : '🔒'}</span>
              <b>{b.name}</b>
              <small>{b.desc}</small>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ShopScreen({ p }: { p: Profile }) {
  const [msg, setMsg] = useState('')
  return (
    <div className="page">
      <h1 className="page-title">🛍️ La boutique</h1>
      <div className="shop-hero">
        <Fox size={150} mood="happy" accessory={p.equipped} />
        <div className="shop-gems">💎 {p.gems}</div>
      </div>
      {msg ? <p className="center shop-msg">{msg}</p> : null}
      <div className="shop">
        {SHOP.map((it) => {
          const owned = p.owned.includes(it.id)
          const worn = p.equipped === it.id
          return (
            <div key={it.id} className="shop-item">
              <span className="shop-emoji">{it.emoji}</span>
              <div className="shop-info">
                <b>{it.name}</b>
                <small>{it.kind === 'freeze' ? `Protège ta série si tu oublies un jour (${p.freezes}/2)` : owned ? 'À toi !' : 'Habille Lirou'}</small>
              </div>
              {owned ? (
                <Btn small color={worn ? 'white' : 'blue'} onClick={() => equip(p.id, worn ? null : it.id)}>
                  {worn ? 'Enlever' : 'Mettre'}
                </Btn>
              ) : (
                <Btn
                  small
                  color="yellow"
                  disabled={p.gems < it.price || (it.kind === 'freeze' && p.freezes >= 2)}
                  onClick={() => {
                    if (buyItem(p.id, it.id)) {
                      sfx.coin()
                      setMsg(`Bravo ! ${it.name} est à toi !`)
                      void speak(`Bravo ! ${it.name} est à toi !`)
                    }
                  }}
                >
                  💎 {it.price}
                </Btn>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
