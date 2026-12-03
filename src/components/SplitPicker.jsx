import { useState } from 'react'

const defaultLabel = (n) => (n === 1 ? 'Just me' : `÷ ${n}`)

/** Quick buttons to pick a divisor (1, 2, 3, 4 …) plus a custom number. */
export default function SplitPicker({ value, onChange, options = [1, 2, 3, 4], label = defaultLabel, name = 'Split' }) {
  const [showCustom, setShowCustom] = useState(!options.includes(value))
  return (
    <div className="chips" role="group" aria-label={name}>
      {options.map((n) => {
        const on = value === n && !showCustom
        return (
          <button
            type="button"
            key={n}
            className={`chip ${on ? 'on' : ''}`}
            aria-pressed={on}
            onClick={() => { setShowCustom(false); onChange(n) }}
          >
            {label(n)}
          </button>
        )
      })}
      {showCustom ? (
        <input
          className="chip-input"
          type="number"
          inputMode="numeric"
          min="1"
          value={value}
          aria-label={`${name}: custom number`}
          autoFocus
          onChange={(e) => onChange(Math.max(1, parseInt(e.target.value || '1', 10)))}
        />
      ) : (
        <button type="button" className="chip" onClick={() => setShowCustom(true)}>Other…</button>
      )}
    </div>
  )
}
