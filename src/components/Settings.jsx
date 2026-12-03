import { useRef } from 'react'
import { defaultData, exportJSON, parseImport } from '../store.js'

const CURRENCIES = ['₪', '$', '€', '£', '']

export default function Settings({ data, setData }) {
  const fileRef = useRef()
  const setCurrency = (c) => setData((d) => ({ ...d, settings: { ...d.settings, currency: c } }))

  const onImport = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const next = parseImport(await file.text())
      if (confirm(`Replace current data with backup (${next.bills.length} bills, ${next.payments.length} transactions)?`)) setData(next)
    } catch (err) {
      alert('Could not read that file: ' + err.message)
    }
    e.target.value = ''
  }

  return (
    <div className="page">
      <h1>Settings</h1>

      <h3 className="section">Currency</h3>
      <div className="chips">
        {CURRENCIES.map((c) => (
          <button key={c || 'none'} className={`chip ${data.settings.currency === c ? 'on' : ''}`} onClick={() => setCurrency(c)}>
            {c || 'None'}
          </button>
        ))}
        <input
          className="chip-input"
          value={data.settings.currency}
          maxLength={4}
          onChange={(e) => setCurrency(e.target.value)}
          aria-label="Custom currency"
        />
      </div>

      <h3 className="section">Backup</h3>
      <p className="muted small">Your data lives only on this phone, in this browser. Download a backup now and then.</p>
      <div className="stack">
        <button className="btn" onClick={() => exportJSON(data)}>⬇ Download backup</button>
        <button className="btn" onClick={() => fileRef.current.click()}>⬆ Restore from backup</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
        <button
          className="btn danger"
          onClick={() => confirm('Delete ALL bills and transactions? This cannot be undone.') && setData(defaultData)}
        >
          Delete all data
        </button>
      </div>

      <p className="muted tiny center" style={{ marginTop: 32 }}>
        {data.bills.length} bills · {data.payments.length} transactions
      </p>
    </div>
  )
}
