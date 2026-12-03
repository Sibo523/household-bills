import { useState } from 'react'
import { Delete, Save } from 'lucide-react'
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
const KEY_LABELS = { C: 'Clear', '⌫': 'Delete last digit', '%': 'Percent', '÷': 'Divide', '×': 'Multiply', '−': 'Minus', '+': 'Plus', '=': 'Equals' }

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
      <h1 className="sr-only">Calculator</h1>
      <div className="display" aria-live="polite">
        <div className="expr num">{expr || '0'}</div>
        <div className="value num">{ok ? fmt(value, cur) : 'Can’t divide by 0'}</div>
      </div>

      <div className="field">
        <span className="label">Split between</span>
        <SplitPicker value={splitBy} onChange={setSplitBy} options={[1, 2, 3, 4, 5]} name="Split between" />
      </div>
      <div className="field">
        <span className="label">Save it up over</span>
        <SplitPicker
          value={months}
          onChange={setMonths}
          options={[1, 2, 3, 6, 12]}
          label={(n) => (n === 1 ? 'Pay now' : `${n} months`)}
          name="Save it up over"
        />
      </div>

      <div className="summary-box">
        <div className="result-row"><span>Total</span><strong className="num">{ok ? fmt(value, cur) : '—'}</strong></div>
        {splitBy > 1 && <div className="result-row"><span>Each person ({splitBy})</span><strong className="num">{ok ? fmt(share, cur) : '—'}</strong></div>}
        {months > 1 && <div className="result-row"><span>Put aside per month</span><strong className="accent num">{ok ? fmt(perMonth, cur) : '—'}</strong></div>}
      </div>

      <div className="keys" role="group" aria-label="Keypad">
        {KEYS.flat().map((k) => (
          <button
            key={k}
            className={`key ${OPS.includes(k) ? 'op' : ''} ${k === '=' ? 'eq' : ''} ${['C', '⌫', '%'].includes(k) ? 'fn' : ''}`}
            onClick={() => press(k)}
            aria-label={KEY_LABELS[k]}
          >
            {k === '⌫' ? <Delete size={22} aria-hidden="true" /> : k}
          </button>
        ))}
      </div>

      <button
        className="btn primary"
        disabled={!ok || value <= 0}
        onClick={() => onSave({ total: Math.round(value * 100) / 100, splitBy })}
      >
        <Save size={20} aria-hidden="true" /> Save as transaction
      </button>
    </div>
  )
}
