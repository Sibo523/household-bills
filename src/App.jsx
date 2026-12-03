import { useState } from 'react'
import { House, ReceiptText, Calculator, History as HistoryIcon, Settings as SettingsIcon } from 'lucide-react'
import { useData } from './store.js'
import { monthKey } from './utils.js'
import Home from './components/Home.jsx'
import Bills from './components/Bills.jsx'
import Calc from './components/Calc.jsx'
import History from './components/History.jsx'
import Settings from './components/Settings.jsx'
import BillForm from './components/BillForm.jsx'
import PaymentForm from './components/PaymentForm.jsx'

const TABS = [
  { id: 'home', label: 'Home', Icon: House },
  { id: 'bills', label: 'Bills', Icon: ReceiptText },
  { id: 'calc', label: 'Calc', Icon: Calculator },
  { id: 'history', label: 'History', Icon: HistoryIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
]

export default function App() {
  const [data, setData] = useData()
  const [tab, setTab] = useState('home')
  const [month, setMonth] = useState(monthKey())
  // sheet: null | { type: 'bill', bill? } | { type: 'payment', initial }
  const [sheet, setSheet] = useState(null)
  const close = () => setSheet(null)

  const saveBill = (bill) => {
    setData((d) => ({
      ...d,
      bills: d.bills.some((b) => b.id === bill.id) ? d.bills.map((b) => (b.id === bill.id ? bill : b)) : [...d.bills, bill],
    }))
    close()
  }
  const deleteBill = (id) => {
    if (!confirm('Delete this bill? Its past transactions are kept.')) return
    setData((d) => ({ ...d, bills: d.bills.filter((b) => b.id !== id) }))
    close()
  }
  const savePayment = (p) => {
    setData((d) => ({
      ...d,
      payments: d.payments.some((x) => x.id === p.id) ? d.payments.map((x) => (x.id === p.id ? p : x)) : [...d.payments, p],
    }))
    close()
  }
  const deletePayment = (id) => {
    if (!confirm('Delete this transaction?')) return
    setData((d) => ({ ...d, payments: d.payments.filter((x) => x.id !== id) }))
    close()
  }

  const payBill = (b) =>
    setSheet({
      type: 'payment',
      initial: { billId: b.id, title: b.name, total: b.amount, splitBy: b.splitBy, month },
    })
  const editPayment = (p) => setSheet({ type: 'payment', initial: p })

  return (
    <div className="app">
      <main>
        {tab === 'home' && (
          <Home
            data={data}
            month={month}
            setMonth={setMonth}
            onPay={payBill}
            onEditPayment={editPayment}
            onAddBill={() => setSheet({ type: 'bill' })}
          />
        )}
        {tab === 'bills' && <Bills data={data} onAdd={() => setSheet({ type: 'bill' })} onEdit={(b) => setSheet({ type: 'bill', bill: b })} />}
        {tab === 'calc' && <Calc data={data} onSave={(init) => setSheet({ type: 'payment', initial: init })} />}
        {tab === 'history' && <History data={data} onEdit={editPayment} onAdd={() => setSheet({ type: 'payment', initial: {} })} />}
        {tab === 'settings' && <Settings data={data} setData={setData} />}
      </main>

      <nav className="tabbar" aria-label="Main">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => { setTab(id); window.scrollTo(0, 0) }} aria-current={tab === id ? 'page' : undefined}>
            <span className="tab-icon" aria-hidden="true"><Icon size={22} strokeWidth={tab === id ? 2.4 : 2} /></span>
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {sheet?.type === 'bill' && (
        <BillForm data={data} bill={sheet.bill} onSave={saveBill} onDelete={() => deleteBill(sheet.bill.id)} onClose={close} />
      )}
      {sheet?.type === 'payment' && (
        <PaymentForm
          data={data}
          initial={sheet.initial}
          onSave={savePayment}
          onDelete={sheet.initial.id ? () => deletePayment(sheet.initial.id) : undefined}
          onClose={close}
        />
      )}
    </div>
  )
}
