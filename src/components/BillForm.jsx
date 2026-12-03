import { useState } from 'react'
import Sheet from './Sheet.jsx'
import SplitPicker from './SplitPicker.jsx'
import { FREQUENCIES, evaluate, fmt, monthKey, round2, uid } from '../utils.js'
import { BILL_ICONS, iconKey } from '../icons.jsx'

export default function BillForm({ data, bill, onSave, onDelete, onClose }) {
  const cur = data.settings.currency
  const [name, setName] = useState(bill?.name ?? '')
  const [icon, setIcon] = useState(iconKey(bill?.icon ?? 'other'))
  const [amountText, setAmountText] = useState(bill ? String(bill.amount) : '')
  const [frequency, setFrequency] = useState(bill?.frequency ?? 1)
  const [startMonth, setStartMonth] = useState(bill?.startMonth ?? monthKey())
  const [dueDay, setDueDay] = useState(bill?.dueDay ?? '')
  const [splitBy, setSplitBy] = useState(bill?.splitBy ?? 1)

  const amount = evaluate(amountText)
  const valid = name.trim() && !Number.isNaN(amount) && amount > 0
  const share = amount / splitBy
  const amountOk = !Number.isNaN(amount) && amount > 0
  const amountError = amountText.trim() && !amountOk ? 'Enter an amount above 0, e.g. 450 or 300+150' : ''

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
        <fieldset className="field">
          <legend>Icon</legend>
          <div className="icons">
            {Object.entries(BILL_ICONS).map(([k, { Icon, label }]) => (
              <button
                type="button"
                key={k}
                className={`icon-pick ${icon === k ? 'on' : ''}`}
                onClick={() => setIcon(k)}
                aria-label={label}
                aria-pressed={icon === k}
              >
                <Icon size={20} aria-hidden="true" />
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Electricity" autoFocus={!bill} />
        </label>
        <label>
          Usual amount (whole bill) <span className="hint">(estimate is fine)</span>
          <input value={amountText} onChange={(e) => setAmountText(e.target.value)} inputMode="decimal" placeholder="0" aria-invalid={!!amountError} aria-describedby={amountError ? 'bill-amount-err' : undefined} />
          {amountError && <span id="bill-amount-err" className="error" role="alert">{amountError}</span>}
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
          <span className="label">Split between</span>
          <SplitPicker value={splitBy} onChange={setSplitBy} name="Split between" />
        </div>
        {valid && (
          <div className="summary-box">
            <div className="result-row"><span>Your part of each bill</span><strong className="num">{fmt(share, cur)}</strong></div>
            <div className="result-row"><span>Put aside every month</span><strong className="accent num">{fmt(share / frequency, cur)}</strong></div>
          </div>
        )}
        <button className="btn primary" disabled={!valid}>Save bill</button>
        {bill && onDelete && <button type="button" className="btn danger" onClick={onDelete}>Delete bill</button>}
      </form>
    </Sheet>
  )
}
