import { SHOP } from '../data/rewards'

export type Mood = 'idle' | 'happy' | 'sad' | 'talk' | 'cheer' | 'sleep'

interface Props {
  size?: number
  mood?: Mood
  accessory?: string | null
  className?: string
}

/** Lirou, le petit renard mascotte. */
export function Fox({ size = 120, mood = 'idle', accessory, className = '' }: Props) {
  const acc = accessory ? SHOP.find((s) => s.id === accessory)?.emoji : null
  const happy = mood === 'happy' || mood === 'cheer'
  return (
    <div className={`fox fox-${mood} ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" width={size} height={size} aria-label="Lirou le renard" role="img">
        <g className="fox-tail">
          <path d="M140 165 C185 165 195 120 178 95 C172 125 155 140 128 150 Z" fill="#ff8a3d" />
          <path d="M178 95 C186 108 188 122 184 132 C176 122 174 108 178 95 Z" fill="#fff" />
        </g>
        <g className="fox-body">
          <ellipse cx="100" cy="162" rx="44" ry="32" fill="#ff8a3d" />
          <ellipse cx="100" cy="170" rx="26" ry="22" fill="#fff4ea" />
          <ellipse cx="78" cy="190" rx="13" ry="8" fill="#5b3a29" />
          <ellipse cx="122" cy="190" rx="13" ry="8" fill="#5b3a29" />
          {mood === 'cheer' ? (
            <>
              <path className="fox-arm-l" d="M62 150 Q40 120 45 100" stroke="#ff8a3d" strokeWidth="14" strokeLinecap="round" fill="none" />
              <path className="fox-arm-r" d="M138 150 Q160 120 155 100" stroke="#ff8a3d" strokeWidth="14" strokeLinecap="round" fill="none" />
            </>
          ) : null}
        </g>
        <g className="fox-head">
          <path d="M50 72 L40 14 L92 50 Z" fill="#ff8a3d" />
          <path d="M150 72 L160 14 L108 50 Z" fill="#ff8a3d" />
          <path d="M54 62 L48 28 L80 50 Z" fill="#5b3a29" />
          <path d="M146 62 L152 28 L120 50 Z" fill="#5b3a29" />
          <path d="M34 92 Q34 46 100 44 Q166 46 166 92 Q166 128 100 142 Q34 128 34 92 Z" fill="#ff8a3d" />
          <path d="M34 96 Q62 100 100 142 Q48 132 34 96 Z" fill="#fff4ea" />
          <path d="M166 96 Q138 100 100 142 Q152 132 166 96 Z" fill="#fff4ea" />
          <ellipse cx="100" cy="122" rx="26" ry="18" fill="#fff4ea" />
          <g className="fox-eyes">
            {happy ? (
              <>
                <path d="M64 90 Q74 78 84 90" stroke="#2b2b2b" strokeWidth="6" strokeLinecap="round" fill="none" />
                <path d="M116 90 Q126 78 136 90" stroke="#2b2b2b" strokeWidth="6" strokeLinecap="round" fill="none" />
              </>
            ) : mood === 'sleep' ? (
              <>
                <path d="M64 88 Q74 96 84 88" stroke="#2b2b2b" strokeWidth="5" strokeLinecap="round" fill="none" />
                <path d="M116 88 Q126 96 136 88" stroke="#2b2b2b" strokeWidth="5" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <>
                <ellipse cx="74" cy="88" rx="9" ry="12" fill="#2b2b2b" />
                <ellipse cx="126" cy="88" rx="9" ry="12" fill="#2b2b2b" />
                <circle cx="77" cy="83" r="3.5" fill="#fff" />
                <circle cx="129" cy="83" r="3.5" fill="#fff" />
                {mood === 'sad' ? (
                  <>
                    <path d="M60 72 L84 78" stroke="#5b3a29" strokeWidth="4" strokeLinecap="round" />
                    <path d="M140 72 L116 78" stroke="#5b3a29" strokeWidth="4" strokeLinecap="round" />
                  </>
                ) : null}
              </>
            )}
          </g>
          <circle cx="58" cy="108" r="8" fill="#ff6b8a" opacity="0.45" />
          <circle cx="142" cy="108" r="8" fill="#ff6b8a" opacity="0.45" />
          <ellipse cx="100" cy="110" rx="9" ry="6.5" fill="#2b2b2b" />
          {mood === 'talk' ? (
            <ellipse className="fox-mouth-talk" cx="100" cy="126" rx="7" ry="6" fill="#7a2b2b" />
          ) : mood === 'sad' ? (
            <path d="M88 130 Q100 120 112 130" stroke="#2b2b2b" strokeWidth="4" strokeLinecap="round" fill="none" />
          ) : happy ? (
            <path d="M86 120 Q100 138 114 120 Z" fill="#7a2b2b" stroke="#2b2b2b" strokeWidth="3" strokeLinejoin="round" />
          ) : (
            <path d="M90 121 Q100 130 110 121" stroke="#2b2b2b" strokeWidth="4" strokeLinecap="round" fill="none" />
          )}
        </g>
      </svg>
      {acc ? <span className={`fox-acc fox-acc-${accessory}`}>{acc}</span> : null}
      {mood === 'sleep' ? <span className="fox-zzz">💤</span> : null}
    </div>
  )
}
