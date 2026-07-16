// Safe math expression parser + evaluator with scientific functions.
// Supports: + - * / ^ % , parentheses, factorial (!), functions,
// constants pi/e, degree/radian mode, hyperbolic functions.

const FUNCS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  log: Math.log10, ln: Math.log,
  sqrt: Math.sqrt, cbrt: Math.cbrt,
  abs: Math.abs, exp: Math.exp,
  floor: Math.floor, ceil: Math.ceil, round: Math.round,
  sign: Math.sign, log2: Math.log2,
}

const CONSTS = { pi: Math.PI, e: Math.E, tau: Math.PI * 2 }

function factorial(n) {
  if (n < 0 || !Number.isFinite(n)) return NaN
  if (n > 170) return Infinity
  if (Math.floor(n) !== n) {
    // gamma approximation for non-integers
    const z = n + 1
    return Math.sqrt((2 * Math.PI) / z) * Math.pow(z / Math.E, z)
  }
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

// Tokenizer
function tokenize(input) {
  const s = input
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\^/g, '^')
    .replace(/π/g, 'pi')
    .replace(/\bmod\b/gi, '%')
    .replace(/\bln\b/gi, 'ln')
    .replace(/\bdeg\b/gi, '')
    .replace(/,/g, '')
    .replace(/\s+/g, '')
  const tokens = []
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/[0-9.]/.test(c)) {
      let num = ''
      while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++]
      // scientific notation: 1e3, 1e-3
      if (s[i] === 'e' && /[0-9+\-]/.test(s[i + 1] || '')) {
        num += s[i++]
        if (/[+\-]/.test(s[i])) num += s[i++]
        while (i < s.length && /[0-9]/.test(s[i])) num += s[i++]
      }
      tokens.push({ t: 'num', v: parseFloat(num) })
      continue
    }
    if (/[a-zA-Z]/.test(c)) {
      let name = ''
      while (i < s.length && /[a-zA-Z]/.test(s[i])) name += s[i++]
      tokens.push({ t: 'name', v: name.toLowerCase() })
      continue
    }
    if ('+-*/%^'.includes(c)) {
      tokens.push({ t: 'op', v: c })
      i++
      continue
    }
    if ('(),!'.includes(c)) {
      tokens.push({ t: 'punct', v: c })
      i++
      continue
    }
    throw new Error(`Unexpected character "${c}"`)
  }
  return tokens
}

// Recursive descent parser -> RPN via shunting yard
function toRPN(tokens, deg) {
  const out = []
  const ops = []
  const prec = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 4, '!': 5 }
  const right = { '^': true }
  let prev = null

  for (let idx = 0; idx < tokens.length; idx++) {
    const tk = tokens[idx]
    if (tk.t === 'num') out.push(tk), (prev = tk)
    else if (tk.t === 'name') {
      if (CONSTS[tk.v] !== undefined) {
        out.push({ t: 'num', v: CONSTS[tk.v] })
        prev = { t: 'num' }
      } else if (FUNCS[tk.v]) {
        ops.push({ t: 'fn', v: tk.v })
        prev = tk
      } else throw new Error(`Unknown name "${tk.v}"`)
    } else if (tk.v === '(') {
      ops.push(tk)
      prev = tk
    } else if (tk.v === ')') {
      while (ops.length && ops[ops.length - 1].v !== '(') out.push(ops.pop())
      if (!ops.length) throw new Error('Mismatched parentheses')
      ops.pop()
      if (ops.length && ops[ops.length - 1].t === 'fn') out.push(ops.pop())
      prev = tk
    } else if (tk.v === '!') {
      out.push({ t: 'op', v: '!' })
      prev = tk
    } else {
      // operator — handle unary minus
      let op = tk.v
      if (op === '-' && (prev === null || prev.v === '(' || prev.t === 'op')) op = 'u-'
      if (op === 'u-') {
        ops.push({ t: 'op', v: 'u-', p: 3, r: true })
      } else {
        while (
          ops.length &&
          ops[ops.length - 1].t === 'op' &&
          ops[ops.length - 1].v !== '(' &&
          (right[ops[ops.length - 1].v]
            ? prec[ops[ops.length - 1].v] > prec[op]
            : prec[ops[ops.length - 1].v] >= prec[op])
        ) {
          out.push(ops.pop())
        }
        ops.push({ t: 'op', v: op, p: prec[op], r: !!right[op] })
      }
      prev = tk
    }
  }
  while (ops.length) {
    const o = ops.pop()
    if (o.v === '(') throw new Error('Mismatched parentheses')
    out.push(o)
  }
  return out
}

function evalRPN(rpn, deg) {
  const st = []
  const toRad = (x) => (deg ? (x * Math.PI) / 180 : x)
  const fromRad = (x) => (deg ? (x * 180) / Math.PI : x)
  for (const tk of rpn) {
    if (tk.t === 'num') st.push(tk.v)
    else if (tk.t === 'fn') {
      const a = st.pop()
      let r
      switch (tk.v) {
        case 'sin': r = Math.sin(toRad(a)); break
        case 'cos': r = Math.cos(toRad(a)); break
        case 'tan': r = Math.tan(toRad(a)); break
        case 'asin': r = fromRad(Math.asin(a)); break
        case 'acos': r = fromRad(Math.acos(a)); break
        case 'atan': r = fromRad(Math.atan(a)); break
        default: r = FUNCS[tk.v](a)
      }
      st.push(r)
    } else if (tk.v === '!') {
      st.push(factorial(st.pop()))
    } else if (tk.v === 'u-') {
      st.push(-st.pop())
    } else {
      const b = st.pop()
      const a = st.pop()
      let r
      switch (tk.v) {
        case '+': r = a + b; break
        case '-': r = a - b; break
        case '*': r = a * b; break
        case '/': r = a / b; break
        case '%': r = a % b; break
        case '^': r = Math.pow(a, b); break
        default: throw new Error('Bad operator')
      }
      st.push(r)
    }
  }
  if (st.length !== 1) throw new Error('Invalid expression')
  return st[0]
}

export function evaluate(expression, { degree = false } = {}) {
  if (!expression || !expression.trim()) return { ok: false, error: 'Empty' }
  try {
    const tokens = tokenize(expression)
    const rpn = toRPN(tokens, degree)
    let val = evalRPN(rpn, degree)
    if (typeof val !== 'number' || Number.isNaN(val)) throw new Error('Not a number')
    if (!Number.isFinite(val)) return { ok: true, value: val, display: val > 0 ? '∞' : '-∞' }
    return { ok: true, value: val, display: formatNumber(val) }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

export function formatNumber(n, precision = 10) {
  if (!Number.isFinite(n)) return n > 0 ? '∞' : '-∞'
  if (Number.isNaN(n)) return 'Error'
  if (n !== 0 && Math.abs(n) < 1e-9) return n.toExponential(4)
  if (Math.abs(n) > 1e15) return n.toExponential(6)
  // trim trailing zeros
  const fixed = parseFloat(n.toFixed(precision))
  return String(fixed)
}

// Live preview without throwing — returns '' or 'Error' string
export function tryPreview(expression, degree = false) {
  if (!expression || !expression.trim()) return ''
  const r = evaluate(expression, { degree })
  return r.ok ? `= ${r.display}` : ''
}
