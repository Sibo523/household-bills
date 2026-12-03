import { ChevronLeft, ChevronRight, Check, PiggyBank, Plus } from 'lucide-react'
import { BillIcon } from '../icons.jsx'
import { addMonths, fmt, isDue, monthKey, monthLabel, monthlySaving, myShare } from '../utils.js'

export default function Home({ data, month, setMonth, onPay, onEditPayment, onAddBill }) {
  const cur = data.settings.currency
  const { bills, payments } = data

  const due = bills.filter((b) => isDue(b, month))
  const paymentsThisMonth = payments.filter((p) => p.month === month)
  const paidFor = (b) => paymentsThisMonth.filter((p) => p.billId === b.id)

  const dueTotal = due.reduce((s, b) => {
    const paid = paidFor(b)
    return s + (paid.length ? paid.reduce((x, p) => x + p.amount, 0) : myShare(b))
  }, 0)
  const paidTotal = paymentsThisMonth.reduce((s, p) => s + p.amount, 0)
  const extras = paymentsThisMonth.filter((p) => !p.billId || !due.some((b) => b.id === p.billId))
  const extrasTotal = extras.reduce((s, p) => s + p.amount, 0)
  const left = Math.max(0, dueTotal + extrasTotal - paidTotal)
  const saveMonthly = bills.reduce((s, b) => s + monthlySaving(b), 0)

  const upcoming = [1, 2, 3].map((i) => {
    const k = addMonths(month, i)
    const list = bills.filter((b) => isDue(b, k))
    return { k, list, total: list.reduce((s, b) => s + myShare(b), 0) }
  })

  return (
    <div className="page">
      <div className="month-nav">
        <button className="icon-btn" onClick={() => setMonth(addMonths(month, -1))} aria-label="Previous month">
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <div className="month-title-wrap">
          <h1 className="month-title" aria-live="polite">{monthLabel(month)}</h1>
          {month !== monthKey() && (
            <button className="link-btn" onClick={() => setMonth(monthKey())}>Back to this month</button>
          )}
        </div>
        <button className="icon-btn" onClick={() => setMonth(addMonths(month, 1))} aria-label="Next month">
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="stats">
        <div className="stat"><span>To pay</span><strong className="num">{fmt(dueTotal + extrasTotal, cur)}</strong></div>
        <div className="stat good"><span>Paid</span><strong className="num">{fmt(paidTotal, cur)}</strong></div>
        <div className="stat warn"><span>Left</span><strong className="num">{fmt(left, cur)}</strong></div>
      </div>

      <div className="card save-card">
        <span className="save-icon" aria-hidden="true"><PiggyBank size={24} /></span>
        <div>
          <div className="label">Put aside every month</div>
          <div className="big accent num">{fmt(saveMonthly, cur)}</div>
          <div className="muted small">
            Covers your share of {bills.length} bill{bills.length === 1 ? '' : 's'}, averaged per month
          </div>
        </div>
      </div>

      <h3 className="section">Bills this month</h3>
      {bills.length === 0 && (
        <div className="empty">
          <p>No bills yet. Add your electricity, water, rent, internet… </p>
          <button className="btn primary" onClick={onAddBill}><Plus size={20} aria-hidden="true" /> Add first bill</button>
        </div>
      )}
      {bills.length > 0 && due.length === 0 && <p className="muted">Nothing due this month 🎉</p>}
      <div className="list">
        {due.map((b) => {
          const paid = paidFor(b)
          const isPaid = paid.length > 0
          return (
            <div key={b.id} className={`row ${isPaid ? 'paid' : ''}`}>
              <BillIcon icon={b.icon} />
              <div className="row-main">
                <div className="row-title">{b.name}</div>
                <div className="muted small">
                  {b.dueDay ? `Due on the ${b.dueDay} · ` : ''}
                  {b.splitBy > 1 ? `${fmt(b.amount, cur)} ÷ ${b.splitBy}` : 'Just me'}
                </div>
              </div>
              {isPaid ? (
                <button className="pill done num" onClick={() => onEditPayment(paid[0])} aria-label={`${b.name} paid, ${fmt(paid.reduce((s, p) => s + p.amount, 0), cur)}. Edit`}>
                  <Check size={16} strokeWidth={3} aria-hidden="true" /> {fmt(paid.reduce((s, p) => s + p.amount, 0), cur)}
                </button>
              ) : (
                <div className="row-end">
                  <div className="amount num">{fmt(myShare(b), cur)}</div>
                  <button className="pill" onClick={() => onPay(b)} aria-label={`Pay ${b.name}`}>Pay</button>
                </div>
              )}
            </div>
          )
        })}
        {extras.map((p) => (
          <button key={p.id} className="row" onClick={() => onEditPayment(p)}>
            <BillIcon icon="other" />
            <div className="row-main">
              <div className="row-title">{p.title}</div>
              <div className="muted small">Extra payment{p.splitBy > 1 ? ` · ${fmt(p.total, cur)} ÷ ${p.splitBy}` : ''}</div>
            </div>
            <span className="pill done num"><Check size={16} strokeWidth={3} aria-hidden="true" /> {fmt(p.amount, cur)}</span>
          </button>
        ))}
      </div>

      {bills.length > 0 && (
        <>
          <h3 className="section">Coming up</h3>
          <div className="list">
            {upcoming.map((u) => (
              <div key={u.k} className="row">
                <div className="row-main">
                  <div className="row-title">{monthLabel(u.k)}</div>
                  <div className="muted small">{u.list.length ? u.list.map((b) => b.name).join(' · ') : 'Nothing due'}</div>
                </div>
                <div className="amount num">{fmt(u.total, cur)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
