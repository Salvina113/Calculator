// Programmer calculator: base conversions + bitwise ops.

export const BASES = {
  hex: { name: 'Hex', radix: 16, prefix: '0x' },
  dec: { name: 'Dec', radix: 10, prefix: '' },
  oct: { name: 'Oct', radix: 8, prefix: '0o' },
  bin: { name: 'Bin', radix: 2, prefix: '0b' },
}

export function toBase(value, radix) {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  const n = Math.trunc(Number(value))
  if (radix === 10) return String(n)
  if (n === 0) return '0'
  const neg = n < 0
  let v = Math.abs(n)
  let out = ''
  const digits = '0123456789ABCDEF'
  while (v > 0) {
    out = digits[v % radix] + out
    v = Math.floor(v / radix)
  }
  return (neg ? '-' : '') + out
}

export function fromBase(str, radix) {
  if (!str) return 0
  const neg = /^-/.test(str)
  const clean = str.replace(/^-/, '').replace(/^0[box]/i, '')
  const n = parseInt(clean, radix)
  return neg ? -n : n
}

export function bitwise(op, a, b = 0, bits = 32) {
  const mask = bits === 32 ? -1 : Math.pow(2, bits) - 1
  const x = Math.trunc(a)
  const y = Math.trunc(b)
  let r
  switch (op) {
    case 'AND': r = x & y; break
    case 'OR': r = x | y; break
    case 'XOR': r = x ^ y; break
    case 'NOT': r = ~x; break
    case 'SHL': r = x << y; break
    case 'SHR': r = x >> y; break
    case 'USHR': r = x >>> y; break
    default: r = 0
  }
  return r
}

// Group binary string into nibbles/bytes for readability.
export function groupBinary(bin) {
  return bin.replace(/^-?/, (m) => m + ' ').replace(/\B(?=(\d{4})+(?!\d))/g, ' ').trim()
}
