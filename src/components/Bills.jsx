import { Plus } from 'lucide-react'
import { BillIcon } from '../icons.jsx'
import { fmt, freqLabel, monthKey, monthLabel, monthlySaving, myShare, nextDue } from '../utils.js'

export default function Bills({ data, onAdd, onEdit }) {
  const cur = data.settings.currency
  const total = data.bills.reduce((s, b) => s + monthlySaving(b), 0)
  const now = monthKey()
  return (
    <div className="page">
      <div className="page-head">
        <h1>Bills</h1>
        <button className="btn primary small" onClick={onAdd}><Plus size={18} aria-hidden="true" /> Add bill</button>
      </div>
      {data.bills.length === 0 && <p className="muted">Add the bills you pay regularly. The app works out how much to save each month.</p>}
      <div className="list">
        {data.bills.map((b) => {
          const nd = nextDue(b, now)
          return (
            <button key={b.id} className="row" onClick={() => onEdit(b)}>
              <BillIcon icon={b.icon} />
              <div className="row-main">
                <div className="row-title">{b.name}</div>
                <div className="muted small">
                  {freqLabel(b.frequency)} · next {nd ? monthLabel(nd, true) : '—'}
                </div>
                <div className="muted small num">
                  {fmt(b.amount, cur)}{b.splitBy > 1 ? ` ÷ ${b.splitBy} = ${fmt(myShare(b), cur)}` : ''}
                </div>
              </div>
              <div className="row-end col">
                <div className="amount accent num">{fmt(monthlySaving(b), cur)}</div>
                <div className="muted tiny">save / month</div>
              </div>
            </button>
          )
        })}
      </div>
      {data.bills.length > 0 && (
        <div className="card total-card">
          <span>Save every month</span>
          <strong className="accent num">{fmt(total, cur)}</strong>
        </div>
      )}
    </div>
  )
}
