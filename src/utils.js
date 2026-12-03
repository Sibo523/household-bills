export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

const pad = (n) => String(n).padStart(2, '0')
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
export const todayISO = (d = new Date()) => `${monthKey(d)}-${pad(d.getDate())}`
export const monthIndex = (key) => {
  const [y, m] = key.split('-').map(Number)
  return y * 12 + (m - 1)
}
export const keyFromIndex = (i) => `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`
export const addMonths = (key, n) => keyFromIndex(monthIndex(key) + n)
export const monthLabel = (key, short = false) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, {
    month: short ? 'short' : 'long',
    year: 'numeric',
  })
}

export const FREQUENCIES = [
  { value: 1, label: 'Every month' },
  { value: 2, label: 'Every 2 months' },
  { value: 3, label: 'Every 3 months' },
  { value: 6, label: 'Every 6 months' },
  { value: 12, label: 'Once a year' },
]
export const freqLabel = (f) => FREQUENCIES.find((x) => x.value === f)?.label ?? `Every ${f} months`

/** Is this bill due in the given month? */
export const isDue = (bill, key) => {
  const diff = monthIndex(key) - monthIndex(bill.startMonth)
  return diff >= 0 && diff % bill.frequency === 0
}
/** The part of the bill that is yours (after splitting). */
export const myShare = (bill) => bill.amount / (bill.splitBy || 1)
/** How much to put aside each month so the bill is covered when it arrives. */
export const monthlySaving = (bill) => myShare(bill) / (bill.frequency || 1)
/** Next month (from `fromKey`, inclusive) this bill is due. */
export const nextDue = (bill, fromKey) => {
  for (let i = 0; i < 240; i++) {
    const k = addMonths(fromKey, i)
    if (isDue(bill, k)) return k
  }
  return null
}

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
export const fmt = (n, cur = '') => {
  if (n == null || Number.isNaN(n)) return '—'
  const s = round2(n).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
  return cur ? `${cur}${s}` : s
}

/**
 * Safe calculator: supports + - × ÷ with normal precedence. No eval().
 * Returns NaN for invalid input.
 */
export function evaluate(expr) {
  const src = String(expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s/g, '')
  if (!src) return 0
  const raw = src.match(/\d+\.?\d*|\.\d+|[-+*/]/g)
  if (!raw || raw.join('') !== src) return NaN
  // merge unary minus into numbers
  const tokens = []
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i]
    const prev = tokens[tokens.length - 1]
    if (t === '-' && (prev === undefined || typeof prev === 'string') && raw[i + 1] && /[\d.]/.test(raw[i + 1][0])) {
      tokens.push(-parseFloat(raw[++i]))
    } else if (/[-+*/]/.test(t)) {
      tokens.push(t)
    } else {
      tokens.push(parseFloat(t))
    }
  }
  // drop trailing operator(s) while typing
  while (typeof tokens[tokens.length - 1] === 'string') tokens.pop()
  if (!tokens.length) return 0
  // pass 1: * /
  const stack = [tokens[0]]
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i]
    const n = tokens[i + 1]
    if (typeof op !== 'string' || typeof n !== 'number') return NaN
    if (op === '*') stack.push(stack.pop() * n)
    else if (op === '/') stack.push(n === 0 ? NaN : stack.pop() / n)
    else stack.push(op, n)
  }
  // pass 2: + -
  let total = stack[0]
  for (let i = 1; i < stack.length; i += 2) total = stack[i] === '+' ? total + stack[i + 1] : total - stack[i + 1]
  return total
}
