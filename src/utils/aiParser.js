// Natural-language calculation parser.
// Turns phrases like "what is 15% of 4500", "emi for 5 lakh loan for 5 years",
// "convert 10 km to miles", "sqrt 144", "sin 30 degrees" into results.

import { evaluate } from './mathEngine'
import { emi, compoundInterest, simpleInterest, gst, discount, profitLoss, convertCurrency, CURRENCIES } from './financial'
import { convert, CATEGORIES } from './converters'

const NUM = '([0-9]+(?:\\.[0-9]+)?)'
const WORD_NUMS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, hundred: 100, thousand: 1000,
}
const SCALES = { lakh: 100000, lac: 100000, crore: 10000000, million: 1e6, billion: 1e9, k: 1000, m: 1e6, b: 1e9 }

function parseScaledNumber(text) {
  // "5 lakh", "2.5 million", "10k"
  const m = text.match(/([0-9]+(?:\.[0-9]+)?)\s*(lakh|lac|crore|million|billion|thousand|[kmb])\b/i)
  if (m) return parseFloat(m[1]) * (SCALES[m[2].toLowerCase()] || 1)
  return null
}

function n(text) {
  const scaled = parseScaledNumber(text)
  if (scaled !== null) return scaled
  const m = text.match(NUM)
  return m ? parseFloat(m[1]) : null
}

// Suggestions shown while typing
export const SUGGESTIONS = [
  'What is 15% of 4500?',
  'EMI for 5 lakh loan for 5 years at 9%',
  'Compound interest on 100000 at 8% for 10 years',
  'Simple interest on 50000 at 6% for 3 years',
  'GST 18% on 2500',
  'Discount 25% on 1999',
  'Profit or loss: cost 1200 sell 1500',
  'Convert 10 km to miles',
  'Convert 100 USD to INR',
  'sqrt(144) + 5^2',
  'sin(30) + cos(60) in degrees',
  '25 * (3 + 4) - 8',
  'factorial of 6',
  'log(1000) + ln(20)',
]

const FORMULA_HINTS = [
  { match: /emi|loan|installment/i, formula: 'EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ − 1)', where: 'P = principal, r = monthly rate, n = months' },
  { match: /compound/i, formula: 'A = P(1 + r/n)^(nt)', where: 'P = principal, r = rate, n = compounds/yr, t = years' },
  { match: /simple interest/i, formula: 'SI = (P × R × T) / 100', where: 'P, R%, T years' },
  { match: /gst|tax/i, formula: 'GST = Amount × Rate / 100', where: 'Add or remove mode' },
  { match: /discount/i, formula: 'Final = Original × (1 − Discount/100)' },
  { match: /profit|loss/i, formula: 'P/L = Sell − Cost ; % = (P/L)/Cost × 100' },
  { match: /percent of/i, formula: 'X% of Y = (X/100) × Y' },
]

export function formulaHints(query) {
  return FORMULA_HINTS.filter((h) => h.match.test(query))
}

export function parseNaturalLanguage(input) {
  const q = (input || '').trim()
  if (!q) return { ok: false, error: 'Type a question or expression.' }
  const text = q.toLowerCase()

  try {
    // --- Percentage of ---
    let m = q.match(new RegExp(`${NUM}\\s*(?:%|percent)\\s*of\\s*${NUM}`, 'i'))
    if (m) {
      const pct = parseFloat(m[1])
      const base = parseFloat(m[2])
      const val = (pct / 100) * base
      return ok(`${pct}% of ${base}`, val, `${pct}% of ${base} = ${fmt(val)}`, 'percentage')
    }
    // "what is X% of Y" with words
    m = q.match(/(?:what is|whats|calculate)\s+([0-9.]+)\s*(?:%|percent)\s*of\s+([0-9.]+)/i)
    if (m) {
      const val = (parseFloat(m[1]) / 100) * parseFloat(m[2])
      return ok(`${m[1]}% of ${m[2]}`, val, `${m[1]}% of ${m[2]} = ${fmt(val)}`, 'percentage')
    }

    // --- EMI ---
    m = text.match(/emi\s+for\s+(.+?)\s+loan\s+for\s+(.+?)(?:\s+at\s+(.+?))?$/)
    if (m) {
      const principal = parseMoney(m[1])
      const years = parseYears(m[2])
      const rate = parseRate(m[3])
      const r = emi({ principal, annualRate: rate, years })
      return ok(
        `EMI ${m[1]} / ${years}y @ ${rate}%`,
        r.emi,
        `Monthly EMI = ${fmt(r.emi)}\nTotal payable = ${fmt(r.total)}\nTotal interest = ${fmt(r.interest)}`,
        'emi',
      )
    }
    m = text.match(/(?:home|car|personal)?\s*loan\s+(?:of\s+)?(.+?)\s+(?:for|over)\s+(.+?)(?:\s+at\s+(.+?))?$/)
    if (m) {
      const principal = parseMoney(m[1])
      const years = parseYears(m[2])
      const rate = parseRate(m[3])
      const r = emi({ principal, annualRate: rate, years })
      return ok('Loan EMI', r.emi, `Monthly EMI = ${fmt(r.emi)}\nTotal = ${fmt(r.total)}\nInterest = ${fmt(r.interest)}`, 'emi')
    }

    // --- Compound interest ---
    m = text.match(/compound(?: interest)?(?: on)?\s+(.+?)\s+at\s+(.+?)\s*(?:%|percent)?\s+for\s+(.+)/)
    if (m) {
      const p = parseMoney(m[1])
      const rate = parseRate(m[2])
      const years = parseYears(m[3])
      const r = compoundInterest({ principal: p, annualRate: rate, years })
      return ok('Compound Interest', r.total, `Maturity = ${fmt(r.total)}\nInterest earned = ${fmt(r.interest)}`, 'compound')
    }

    // --- Simple interest ---
    m = text.match(/simple(?: interest)?(?: on)?\s+(.+?)\s+at\s+(.+?)\s*(?:%|percent)?\s+for\s+(.+)/)
    if (m) {
      const p = parseMoney(m[1])
      const rate = parseRate(m[2])
      const years = parseYears(m[3])
      const r = simpleInterest({ principal: p, annualRate: rate, years })
      return ok('Simple Interest', r.interest, `Interest = ${fmt(r.interest)}\nTotal = ${fmt(r.total)}`, 'simple')
    }

    // --- GST ---
    m = text.match(/gst\s+([0-9.]+)\s*(?:%|percent)?\s+(?:on\s+)?([0-9.]+)/)
    if (m) {
      const r = gst({ amount: parseFloat(m[2]), rate: parseFloat(m[1]), mode: 'add' })
      return ok('GST', r.total, `GST ${m[1]}% on ${m[2]} = ${fmt(r.tax)}\nTotal = ${fmt(r.total)}`, 'gst')
    }

    // --- Discount ---
    m = text.match(/discount\s+([0-9.]+)\s*(?:%|percent)?\s+(?:on\s+)?([0-9.]+)/)
    if (m) {
      const r = discount({ original: parseFloat(m[2]), percent: parseFloat(m[1]) })
      return ok('Discount', r.final, `Save ${fmt(r.saved)}\nFinal price = ${fmt(r.final)}`, 'discount')
    }

    // --- Profit / Loss ---
    m = text.match(/(?:profit|loss)(?: or loss)?(?:[:\s]+cost\s+)?([0-9.]+)\s*(?:sell|selling)?\s*([0-9.]+)/)
    if (m) {
      const r = profitLoss({ cost: parseFloat(m[1]), sell: parseFloat(m[2]) })
      return ok('Profit/Loss', r.amount, `${r.type}: ${fmt(r.amount)} (${fmt(r.percent)}%)`, 'pl')
    }

    // --- Currency ---
    m = text.match(/convert\s+([0-9.]+)\s+([a-z]{3})\s+to\s+([a-z]{3})/i)
    if (m && CURRENCIES.includes(m[2].toUpperCase()) && CURRENCIES.includes(m[3].toUpperCase())) {
      const val = convertCurrency(parseFloat(m[1]), m[2].toUpperCase(), m[3].toUpperCase())
      return ok('Currency', val, `${m[1]} ${m[2].toUpperCase()} = ${fmt(val)} ${m[3].toUpperCase()}`, 'currency')
    }

    // --- Unit conversion ---
    m = text.match(/convert\s+([0-9.]+)\s+([a-zµ]+)\s+to\s+([a-zµ]+)/i)
    if (m) {
      const { unit, category } = findUnit(m[2].toLowerCase())
      const target = findUnit(m[3].toLowerCase())
      if (unit && target?.unit) {
        const val = convert(category, parseFloat(m[1]), unit, target.unit)
        return ok('Convert', val, `${m[1]} ${m[2]} = ${fmt(val)} ${m[3]}`, 'convert')
      }
    }

    // --- Factorial "of" ---
    m = text.match(/factorial\s+of\s+([0-9]+)/i)
    if (m) {
      const v = parseInt(m[1], 10)
      const res = factorial(v)
      return ok('Factorial', res, `${v}! = ${fmt(res)}`, 'factorial')
    }

    // --- "sqrt of 144" ---
    m = text.match(/sqrt\s+of\s+([0-9.]+)/i)
    if (m) {
      const v = Math.sqrt(parseFloat(m[1]))
      return ok('Sqrt', v, `√${m[1]} = ${fmt(v)}`, 'sqrt')
    }

    // --- Generic math expression fallback ---
    // strip "what is", "calculate", "whats", "compute", trailing "?"
    const cleaned = q
      .replace(/^(what(?:'s| is)|calculate|compute|solve|find)\s+/i, '')
      .replace(/\?+$/, '')
      .replace(/\bin degrees?\b/i, '')
      .replace(/\bin radians?\b/i, '')
    const degree = /deg/i.test(q)
    const res = evaluate(cleaned, { degree })
    if (res.ok) return ok('Expression', res.value, `${cleaned} = ${res.display}`, 'math')

    return { ok: false, error: res.error || "Sorry, I couldn't parse that. Try a suggestion below." }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

function ok(kind, value, display, tag) {
  return { ok: true, kind, value, display, tag }
}
function fmt(v) {
  if (!Number.isFinite(v)) return String(v)
  return parseFloat(v.toFixed(8)).toString()
}
function factorial(n) {
  if (n < 0 || n > 170) return NaN
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

function parseMoney(s) {
  const scaled = parseScaledNumber(s)
  if (scaled !== null) return scaled
  const m = String(s).match(/([0-9]+(?:\.[0-9]+)?)/)
  return m ? parseFloat(m[1]) : 0
}
function parseYears(s) {
  const m = String(s).match(/([0-9]+(?:\.[0-9]+)?)/)
  return m ? parseFloat(m[1]) : 1
}
function parseRate(s) {
  if (!s) return 0
  const m = String(s).match(/([0-9]+(?:\.[0-9]+)?)/)
  return m ? parseFloat(m[1]) : 0
}

function findUnit(token) {
  for (const [cat, def] of Object.entries(CATEGORIES)) {
    for (const [key, u] of Object.entries(def.units)) {
      if (key === token || u.name.toLowerCase() === token) return { unit: key, category: cat }
    }
  }
  return {}
}
