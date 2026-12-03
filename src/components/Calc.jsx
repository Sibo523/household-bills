import { useState } from 'react'
import SplitPicker from './SplitPicker.jsx'
import { evaluate, fmt } from '../utils.js'

const KEYS = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['00', '0', '.', '='],
]
const OPS = ['÷', '×', '−', '+']

export default function Calc({ data, onSave }) {
  const cur = data.settings.currency
  const [expr, setExpr] = useState('')
  const [splitBy, setSplitBy] = useState(1)
  const [months, setMonths] = useState(1)

  const value = evaluate(expr)
  const ok = !Number.isNaN(value)
  const share = value / splitBy
  const perMonth = share / months

  const press = (k) => {
    if (k === 'C') return setExpr('')
    if (k === '⌫') return setExpr((e) => e.slice(0, -1))
    if (k === '=') return ok && setExpr(String(Math.round(value * 100) / 100))
    if (k === '%') return ok && setExpr(String(Math.round(value) / 100))
    setExpr((e) => {
      const last = e.slice(-1)
      if (OPS.includes(k)) {
        if (!e) return k === '−' ? '−' : e
        if (OPS.includes(last)) return e.slice(0, -1) + k
      }
      if (k === '.') {
        const lastNum = e.split(/[÷×−+]/).pop()
        if (lastNum.includes('.')) return e
      }
      return e + k
    })
  }

  return (
    <div className="page calc">
      <div className="display">
        <div className="expr">{expr || '0'}</div>
        <div className="value">{ok ? fmt(value, cur) : 'Error'}</div>
      </div>

      <div className="field">
        <span>Split between</span>
        <SplitPicker value={splitBy} onChange={setSplitBy} options={[1, 2, 3, 4, 5]} />
      </div>
      <div className="field">
        <span>Save it up over</span>
        <SplitPicker
          value={months}
          onChange={setMonths}
          options={[1, 2, 3, 6, 12]}
          label={(n) => (n === 1 ? 'Now' : `${n} mo`)}
        />
      </div>

      <div className="summary-box">
        <div className="result-row"><span>Total</span><strong>{ok ? fmt(value, cur) : '—'}</strong></div>
        {splitBy > 1 && <div className="result-row"><span>Each person ({splitBy})</span><strong>{ok ? fmt(share, cur) : '—'}</strong></div>}
        {months > 1 && <div className="result-row"><span>Put aside per month</span><strong className="accent">{ok ? fmt(perMonth, cur) : '—'}</strong></div>}
      </div>

      <div className="keys">
        {KEYS.flat().map((k) => (
          <button
            key={k}
            className={`key ${OPS.includes(k) ? 'op' : ''} ${k === '=' ? 'eq' : ''} ${['C', '⌫', '%'].includes(k) ? 'fn' : ''}`}
            onClick={() => press(k)}
          >
            {k}
          </button>
        ))}
      </div>

      <button
        className="btn primary"
        disabled={!ok || value <= 0}
        onClick={() => onSave({ total: Math.round(value * 100) / 100, splitBy })}
      >
        Save as transaction
      </button>
    </div>
  )
}
