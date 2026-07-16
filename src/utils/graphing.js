// Compile a user function string like "sin(x)*x" into an evaluator.
// Uses mathEngine's tokenizer-free approach: we replace ^ -> ** and wrap in Function.
import { evaluate } from './mathEngine'

const SAFE = /^[\sa-zA-Z0-9._+\-*/%^(),!]+$/

export function compileFunction(expr) {
  if (!expr || !expr.trim()) return null
  if (!SAFE.test(expr)) throw new Error('Invalid characters in function')
  const body = expr
    .replace(/\^/g, '**')
    .replace(/\bpi\b/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E')
    .replace(/\b(sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|log|ln|sqrt|cbrt|abs|exp|floor|ceil|round|sign|log2)\b/g, (m) => {
      if (m === 'ln') return 'Math.log'
      if (m === 'log') return 'Math.log10'
      return `Math.${m}`
    })
  // eslint-disable-next-line no-new-func
  const fn = new Function('x', `"use strict"; return (${body});`)
  // test compile
  const t = fn(1)
  if (typeof t !== 'number') throw new Error('Function did not return a number')
  return fn
}

export function sample(fn, xMin, xMax, points = 200) {
  const xs = []
  const ys = []
  const step = (xMax - xMin) / (points - 1)
  for (let i = 0; i < points; i++) {
    const x = xMin + i * step
    let y
    try { y = fn(x) } catch { y = NaN }
    xs.push(x)
    ys.push(y)
  }
  return { xs, ys }
}

export function niceBounds(data) {
  let lo = Infinity, hi = -Infinity
  for (const y of data.ys) {
    if (Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y) }
  }
  if (!Number.isFinite(lo)) { lo = -1; hi = 1 }
  if (lo === hi) { lo -= 1; hi += 1 }
  const pad = (hi - lo) * 0.1
  return { min: lo - pad, max: hi + pad }
}
