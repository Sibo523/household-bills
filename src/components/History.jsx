import { Plus } from 'lucide-react'
import { BillIcon } from '../icons.jsx'
import { fmt, monthLabel } from '../utils.js'

export default function History({ data, onEdit, onAdd }) {
  const cur = data.settings.currency
  const byMonth = {}
  for (const p of data.payments) (byMonth[p.month] ??= []).push(p)
  const months = Object.keys(byMonth).sort().reverse()
  const billIcon = (id) => data.bills.find((b) => b.id === id)?.icon ?? 'other'

  return (
    <div className="page">
      <div className="page-head">
        <h1>History</h1>
        <button className="btn primary small" onClick={onAdd}><Plus size={18} aria-hidden="true" /> Add</button>
      </div>
      {months.length === 0 && <p className="muted">No transactions yet. Pay a bill from Home or save one from the calculator.</p>}
      {months.map((m) => {
        const list = byMonth[m].sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt)
        const total = list.reduce((s, p) => s + p.amount, 0)
        return (
          <div key={m} className="month-group">
            <div className="month-group-head">
              <h2>{monthLabel(m)}</h2>
              <strong className="num">{fmt(total, cur)}</strong>
            </div>
            <div className="list">
              {list.map((p) => (
                <button key={p.id} className="row" onClick={() => onEdit(p)}>
                  <BillIcon icon={billIcon(p.billId)} />
                  <div className="row-main">
                    <div className="row-title">{p.title}</div>
                    <div className="muted small">
                      {p.date}
                      {p.splitBy > 1 ? ` · ${fmt(p.total, cur)} ÷ ${p.splitBy}` : ''}
                      {p.note ? ` · ${p.note}` : ''}
                    </div>
                  </div>
                  <div className="amount num">{fmt(p.amount, cur)}</div>
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
