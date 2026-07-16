// Financial calculations: EMI, compound/simple interest, GST, discount, P&L, currency.

export function emi({ principal, annualRate, years }) {
  const p = Number(principal)
  const r = Number(annualRate) / 12 / 100
  const n = Number(years) * 12
  if (!p || p <= 0) return { emi: 0, total: 0, interest: 0, schedule: [] }
  if (r === 0) {
    const e = p / n
    return { emi: e, total: e * n, interest: 0, schedule: buildSchedule(p, 0, n, e, 0) }
  }
  const e = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  const total = e * n
  const interest = total - p
  return { emi: e, total, interest, schedule: buildSchedule(p, r, n, e) }
}

function buildSchedule(p, r, n, e, rate = r) {
  const rows = []
  let bal = p
  const step = Math.max(1, Math.floor(n / 12))
  for (let m = 1; m <= n; m++) {
    const i = bal * rate
    const cap = e - i
    bal -= cap
    if (m === 1 || m === n || m % step === 0) {
      rows.push({ month: m, interest: i, principal: cap, balance: Math.max(0, bal) })
    }
  }
  return rows
}

export function compoundInterest({ principal, annualRate, years, compoundsPerYear = 12, contribution = 0 }) {
  const p = Number(principal)
  const r = Number(annualRate) / 100
  const n = Number(compoundsPerYear)
  const t = Number(years)
  const c = Number(contribution) || 0
  const base = p * Math.pow(1 + r / n, n * t)
  const contrib = c > 0 && r > 0 ? c * ((Math.pow(1 + r / n, n * t) - 1) / (r / n)) : c * n * t
  const total = base + contrib
  return { total, interest: total - p - c * n * t, invested: p + c * n * t }
}

export function simpleInterest({ principal, annualRate, years }) {
  const p = Number(principal)
  const r = Number(annualRate)
  const t = Number(years)
  const interest = (p * r * t) / 100
  return { interest, total: p + interest }
}

export function gst({ amount, rate, mode = 'add' }) {
  const a = Number(amount)
  const r = Number(rate)
  if (mode === 'add') {
    const tax = (a * r) / 100
    return { tax, total: a + tax, base: a }
  }
  const base = a / (1 + r / 100)
  return { tax: a - base, total: a, base }
}

export function discount({ original, percent }) {
  const o = Number(original)
  const p = Number(percent)
  const save = (o * p) / 100
  return { saved: save, final: o - save, discount: p }
}

export function profitLoss({ cost, sell }) {
  const c = Number(cost)
  const s = Number(sell)
  const diff = s - c
  const pct = c !== 0 ? (diff / c) * 100 : 0
  return { amount: diff, percent: pct, type: diff >= 0 ? 'Profit' : 'Loss' }
}

// Static-ish currency table (rates relative to USD). For a real app these would be live.
const RATES = {
  USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.2, JPY: 156.4, AUD: 1.51,
  CAD: 1.36, CNY: 7.24, CHF: 0.89, SGD: 1.35, AED: 3.67, BTC: 0.0000154,
}
export const CURRENCIES = Object.keys(RATES)

export function convertCurrency(amount, from, to) {
  const usd = amount / RATES[from]
  return usd * RATES[to]
}
