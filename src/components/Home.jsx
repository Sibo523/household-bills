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
        <button className="icon-btn" onClick={() => setMonth(addMonths(month, -1))}>‹</button>
        <button className="month-title" onClick={() => setMonth(monthKey())}>{monthLabel(month)}</button>
        <button className="icon-btn" onClick={() => setMonth(addMonths(month, 1))}>›</button>
      </div>

      <div className="stats">
        <div className="stat"><span>To pay</span><strong>{fmt(dueTotal + extrasTotal, cur)}</strong></div>
        <div className="stat good"><span>Paid</span><strong>{fmt(paidTotal, cur)}</strong></div>
        <div className="stat warn"><span>Left</span><strong>{fmt(left, cur)}</strong></div>
      </div>

      <div className="card save-card">
        <div>
          <div className="muted small">Put aside every month</div>
          <div className="big accent">{fmt(saveMonthly, cur)}</div>
        </div>
        <div className="muted small right">
          covers all {bills.length} bill{bills.length === 1 ? '' : 's'}<br />(your share, averaged per month)
        </div>
      </div>

      <h3 className="section">Bills this month</h3>
      {bills.length === 0 && (
        <div className="empty">
          <p>No bills yet. Add your electricity, water, rent, internet… </p>
          <button className="btn primary" onClick={onAddBill}>+ Add first bill</button>
        </div>
      )}
      {bills.length > 0 && due.length === 0 && <p className="muted">Nothing due this month 🎉</p>}
      <div className="list">
        {due.map((b) => {
          const paid = paidFor(b)
          const isPaid = paid.length > 0
          return (
            <div key={b.id} className={`row ${isPaid ? 'paid' : ''}`}>
              <div className="row-icon">{b.icon}</div>
              <div className="row-main">
                <div className="row-title">{b.name}</div>
                <div className="muted small">
                  {b.dueDay ? `Due on the ${b.dueDay} · ` : ''}
                  {b.splitBy > 1 ? `${fmt(b.amount, cur)} ÷ ${b.splitBy}` : 'Just me'}
                </div>
              </div>
              {isPaid ? (
                <button className="pill done" onClick={() => onEditPayment(paid[0])}>
                  ✓ {fmt(paid.reduce((s, p) => s + p.amount, 0), cur)}
                </button>
              ) : (
                <div className="row-end">
                  <div className="amount">{fmt(myShare(b), cur)}</div>
                  <button className="pill" onClick={() => onPay(b)}>Pay</button>
                </div>
              )}
            </div>
          )
        })}
        {extras.map((p) => (
          <button key={p.id} className="row" onClick={() => onEditPayment(p)}>
            <div className="row-icon">🧾</div>
            <div className="row-main">
              <div className="row-title">{p.title}</div>
              <div className="muted small">Extra payment{p.splitBy > 1 ? ` · ${fmt(p.total, cur)} ÷ ${p.splitBy}` : ''}</div>
            </div>
            <div className="pill done">✓ {fmt(p.amount, cur)}</div>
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
                  <div className="muted small">{u.list.length ? u.list.map((b) => `${b.icon} ${b.name}`).join(' · ') : 'Nothing due'}</div>
                </div>
                <div className="amount">{fmt(u.total, cur)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
