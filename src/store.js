import { useEffect, useState } from 'react'

const KEY = 'household-bills.v1'

export const defaultData = {
  bills: [],
  payments: [],
  settings: { currency: '₪' },
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultData
    const d = JSON.parse(raw)
    return { ...defaultData, ...d, settings: { ...defaultData.settings, ...d.settings } }
  } catch {
    return defaultData
  }
}

export function useData() {
  const [data, setData] = useState(load)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data))
  }, [data])
  return [data, setData]
}

export function exportJSON(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `household-bills-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function parseImport(text) {
  const d = JSON.parse(text)
  if (!Array.isArray(d.bills) || !Array.isArray(d.payments)) throw new Error('Not a backup file')
  return { ...defaultData, ...d, settings: { ...defaultData.settings, ...d.settings } }
}
