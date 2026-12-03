import { useState } from 'react'
import Sheet from './Sheet.jsx'
import SplitPicker from './SplitPicker.jsx'
import { evaluate, fmt, monthKey, todayISO, uid, round2 } from '../utils.js'

/**
 * Add / edit a transaction (a payment).
 * `initial` can prefill: total, splitBy, billId, title, month.
 */
export default function PaymentForm({ data, initial = {}, onSave, onDelete, onClose }) {
  const cur = data.settings.currency
  const [title, setTitle] = useState(initial.title ?? '')
  const [billId, setBillId] = useState(initial.billId ?? '')
  const [totalText, setTotalText] = useState(initial.total != null ? String(round2(initial.total)) : '')
  const [splitBy, setSplitBy] = useState(initial.splitBy ?? 1)
  const [date, setDate] = useState(initial.date ?? todayISO())
  const [month, setMonth] = useState(initial.month ?? monthKey())
  const [note, setNote] = useState(initial.note ?? '')

  const total = evaluate(totalText)
  const share = total / splitBy
  const valid = !Number.isNaN(total) && total > 0
  const amountError = totalText.trim() && !valid ? 'Enter an amount above 0, e.g. 250 or 120+85' : ''

  const pickBill = (id) => {
    setBillId(id)
    const b = data.bills.find((x) => x.id === id)
    if (b) {
      if (!title || data.bills.some((x) => x.name === title)) setTitle(b.name)
      if (!totalText) setTotalText(String(b.amount))
      setSplitBy(b.splitBy || 1)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    const bill = data.bills.find((x) => x.id === billId)
    onSave({
      id: initial.id ?? uid(),
      title: title.trim() || bill?.name || 'Payment',
      billId: billId || null,
      total: round2(total),
      splitBy,
      amount: round2(share),
      date,
      month,
      note: note.trim(),
      createdAt: initial.createdAt ?? Date.now(),
    })
  }

  return (
    <Sheet title={initial.id ? 'Edit transaction' : 'Save transaction'} onClose={onClose}>
      <form onSubmit={submit} className="form">
        {data.bills.length > 0 && (
          <label>
            Bill
            <select value={billId} onChange={(e) => pickBill(e.target.value)}>
              <option value="">— Not linked to a bill —</option>
              {data.bills.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
        )}
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Electricity" />
        </label>
        <label>
          Total amount <span className="hint">(you can type 120+85)</span>
          <input
            value={totalText}
            onChange={(e) => setTotalText(e.target.value)}
            inputMode="decimal"
            placeholder="0"
            autoFocus={!initial.total}
            aria-invalid={!!amountError}
            aria-describedby={amountError ? 'pay-amount-err' : undefined}
          />
          {amountError && <span id="pay-amount-err" className="error" role="alert">{amountError}</span>}
        </label>
        <div className="field">
          <span className="label">Split between</span>
          <SplitPicker value={splitBy} onChange={setSplitBy} name="Split between" />
        </div>
        <div className="result-row">
          <span>Your part</span>
          <strong className="accent num">{valid ? fmt(share, cur) : '—'}</strong>
        </div>
        <div className="two">
          <label>
            Paid on
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            For month
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          </label>
        </div>
        <label>
          Note
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="optional" />
        </label>
        <button className="btn primary" disabled={!valid}>Save</button>
        {onDelete && (
          <button type="button" className="btn danger" onClick={onDelete}>Delete transaction</button>
        )}
      </form>
    </Sheet>
  )
}
