import { useState } from 'react'
import Sheet from './Sheet.jsx'
import SplitPicker from './SplitPicker.jsx'
import { FREQUENCIES, evaluate, fmt, monthKey, round2, uid } from '../utils.js'

const ICONS = ['⚡', '💧', '🔥', '🏠', '📶', '📱', '🚗', '🛡️', '🗑️', '📺', '🏛️', '🧾']

export default function BillForm({ data, bill, onSave, onDelete, onClose }) {
  const cur = data.settings.currency
  const [name, setName] = useState(bill?.name ?? '')
  const [icon, setIcon] = useState(bill?.icon ?? '🧾')
  const [amountText, setAmountText] = useState(bill ? String(bill.amount) : '')
  const [frequency, setFrequency] = useState(bill?.frequency ?? 1)
  const [startMonth, setStartMonth] = useState(bill?.startMonth ?? monthKey())
  const [dueDay, setDueDay] = useState(bill?.dueDay ?? '')
  const [splitBy, setSplitBy] = useState(bill?.splitBy ?? 1)

  const amount = evaluate(amountText)
  const valid = name.trim() && !Number.isNaN(amount) && amount > 0
  const share = amount / splitBy

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    onSave({
      id: bill?.id ?? uid(),
      name: name.trim(),
      icon,
      amount: round2(amount),
      frequency: Number(frequency),
      startMonth,
      dueDay: dueDay ? Number(dueDay) : null,
      splitBy,
    })
  }

  return (
    <Sheet title={bill ? 'Edit bill' : 'New bill'} onClose={onClose}>
      <form onSubmit={submit} className="form">
        <div className="icons">
          {ICONS.map((i) => (
            <button type="button" key={i} className={`icon-pick ${icon === i ? 'on' : ''}`} onClick={() => setIcon(i)}>{i}</button>
          ))}
        </div>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Electricity" autoFocus={!bill} />
        </label>
        <label>
          Usual amount (whole bill) <span className="hint">(estimate is fine)</span>
          <input value={amountText} onChange={(e) => setAmountText(e.target.value)} inputMode="decimal" placeholder="0" />
        </label>
        <label>
          How often it comes
          <select value={frequency} onChange={(e) => setFrequency(Number(e.target.value))}>
            {FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </label>
        <div className="two">
          <label>
            Next / first due
            <input type="month" value={startMonth} onChange={(e) => setStartMonth(e.target.value)} />
          </label>
          <label>
            Day of month
            <input type="number" inputMode="numeric" min="1" max="31" value={dueDay} onChange={(e) => setDueDay(e.target.value)} placeholder="optional" />
          </label>
        </div>
        <div className="field">
          <span>Split between</span>
          <SplitPicker value={splitBy} onChange={setSplitBy} />
        </div>
        {valid && (
          <div className="summary-box">
            <div className="result-row"><span>Your part of each bill</span><strong>{fmt(share, cur)}</strong></div>
            <div className="result-row"><span>Put aside every month</span><strong className="accent">{fmt(share / frequency, cur)}</strong></div>
          </div>
        )}
        <button className="btn primary" disabled={!valid}>Save bill</button>
        {bill && onDelete && <button type="button" className="btn danger" onClick={onDelete}>Delete bill</button>}
      </form>
    </Sheet>
  )
}
