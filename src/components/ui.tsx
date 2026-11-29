import { useMemo, type ReactNode } from 'react'
import type { Word } from '../engine/words'
import { sfx } from '../audio/sfx'

/** Mot affiché syllabe par syllabe (couleurs alternées), lettres muettes en gris. */
export function WordView({ word, blank, filled, size = 'lg' }: { word: Word; blank?: number; filled?: string | null; size?: 'md' | 'lg' | 'xl' }) {
  let gi = 0
  return (
    <span className={`word word-${size}`} aria-label={blank === undefined ? word.text : undefined}>
      {word.syllables.map((syl, si) => (
        <span key={si} className={`syl syl-${si % 2}`}>
          {syl.map((g) => {
            const idx = gi++
            if (idx === blank) {
              return (
                <span key={idx} className={`blank ${filled ? 'blank-filled' : ''}`}>
                  {filled ?? '\u00a0\u00a0'}
                </span>
              )
            }
            return (
              <span key={idx} className={g.silent ? 'mute' : undefined}>
                {g.text}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}

export function SpeakButton({ onClick, big, slow, label = 'Écouter' }: { onClick: () => void; big?: boolean; slow?: boolean; label?: string }) {
  return (
    <button
      className={`speak-btn ${big ? 'speak-big' : ''} ${slow ? 'speak-slow' : ''}`}
      onClick={() => {
        sfx.tap()
        onClick()
      }}
      aria-label={label}
    >
      {slow ? '🐢' : '🔊'}
    </button>
  )
}

export function Btn({
  children,
  onClick,
  color = 'green',
  disabled,
  wide,
  small,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  color?: 'green' | 'blue' | 'red' | 'white' | 'yellow' | 'purple' | 'orange'
  disabled?: boolean
  wide?: boolean
  small?: boolean
  className?: string
}) {
  return (
    <button
      className={`btn btn-${color} ${wide ? 'btn-wide' : ''} ${small ? 'btn-small' : ''} ${className}`}
      disabled={disabled}
      onClick={() => {
        sfx.tap()
        onClick?.()
      }}
    >
      {children}
    </button>
  )
}

export function ProgressBar({ value, color = '#58cc02', height = 16 }: { value: number; color?: string; height?: number }) {
  return (
    <div className="pbar" style={{ height }}>
      <div className="pbar-fill" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }}>
        <div className="pbar-shine" />
      </div>
    </div>
  )
}

const COLORS = ['#58cc02', '#1cb0f6', '#ff4b4b', '#ffc800', '#ce82ff', '#ff9600', '#ff86d0']

export function Confetti({ count = 90 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.2 + Math.random() * 1.8,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * 360,
        size: 7 + Math.random() * 8,
        round: Math.random() < 0.3,
      })),
    [count],
  )
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            background: p.color,
            width: p.size,
            height: p.round ? p.size : p.size * 0.45,
            borderRadius: p.round ? '50%' : 2,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </div>
  )
}

export function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fermer">
          ✕
        </button>
        {children}
      </div>
    </div>
  )
}
