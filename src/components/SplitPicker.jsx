import { useState } from 'react'

/** Quick buttons to pick a divisor (1, 2, 3, 4 …) plus a custom number. */
const defaultLabel = (n) => (n === 1 ? 'Just me' : `÷${n}`)

export default function SplitPicker({ value, onChange, options = [1, 2, 3, 4], label = defaultLabel }) {
  const custom = !options.includes(value)
  const [showCustom, setShowCustom] = useState(custom)
  return (
    <div className="chips">
      {options.map((n) => (
        <button
          type="button"
          key={n}
          className={`chip ${value === n && !showCustom ? 'on' : ''}`}
          onClick={() => { setShowCustom(false); onChange(n) }}
        >
          {label(n)}
        </button>
      ))}
      {showCustom ? (
        <input
          className="chip-input"
          type="number"
          inputMode="numeric"
          min="1"
          value={value}
          autoFocus
          onChange={(e) => onChange(Math.max(1, parseInt(e.target.value || '1', 10)))}
        />
      ) : (
        <button type="button" className="chip" onClick={() => setShowCustom(true)}>Other…</button>
      )}
    </div>
  )
}
