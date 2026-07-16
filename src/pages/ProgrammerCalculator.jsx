import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import GlassCard from '../components/GlassCard'
import CalcKey from '../components/CalcKey'
import NeonButton from '../components/NeonButton'
import { useSettings } from '../context/SettingsContext'
import { useSound } from '../hooks/useSound'
import { useHistory } from '../context/HistoryContext'
import { useKeyboard } from '../hooks/useKeyboard'
import { BASES, toBase, fromBase, bitwise, groupBinary } from '../utils/programmer'
import { copyToClipboard } from '../utils/exporters'

const BITS = [8, 16, 32]

export default function ProgrammerCalculator() {
  const { settings } = useSettings()
  const sound = useSound(settings.sound)
  const { add } = useHistory()
  const [base, setBase] = useState('dec')
  const [bits, setBits] = useState(32)
  const [expr, setExpr] = useState('0')
  const [op, setOp] = useState(null)
  const [operand, setOperand] = useState(null)
  const [fresh, setFresh] = useState(true)
  const [error, setError] = useState('')

  const value = useMemo(() => {
    try { return fromBase(expr, BASES[base].radix) } catch { return 0 }
  }, [expr, base])

  const representations = useMemo(() => ({
    bin: toBase(value, 2), oct: toBase(value, 8), dec: toBase(value, 10), hex: toBase(value, 16),
  }), [value])

  const setDigit = (digit) => {
    setError('')
    if (fresh || expr === '0') {
      setExpr(base === 'hex' && /[A-F]/.test(digit) ? digit : digit)
      setFresh(false)
    } else {
      setExpr((e) => e + digit)
    }
    sound('tap')
  }

  const clearAll = () => {
    setExpr('0'); setOp(null); setOperand(null); setFresh(true); setError(''); sound('tap')
  }

  const backspace = () => {
    setExpr((e) => (e.length > 1 ? e.slice(0, -1) : '0'))
    setFresh(false)
  }

  const setBinOp = (nextOp) => {
    if (op && operand !== null && !fresh) compute()
    else setOperand(value)
    setOp(nextOp)
    setFresh(true)
    sound('op')
  }

  const compute = () => {
    if (op && operand !== null) {
      let r
      if (op === 'NOT') r = bitwise('NOT', value, 0, bits)
      else r = bitwise(op, operand, value, bits)
      const out = toBase(r, BASES[base].radix)
      setExpr(out === '' ? '0' : out)
      setOperand(r)
      setOp(null)
      setFresh(true)
      sound('eq')
      add({ tool: 'Programmer', expression: `${operand} ${op} ${value}`, result: out, raw: r })
    }
  }

  const switchBase = (b) => {
    setBase(b)
    setExpr(toBase(value, BASES[b].radix) || '0')
    setFresh(true)
    sound('op')
  }

  const handlers = useMemo(() => ({
    '0': () => setDigit('0'), '1': () => setDigit('1'),
    '2': () => setDigit('2'), '3': () => setDigit('3'), '4': () => setDigit('4'),
    '5': () => setDigit('5'), '6': () => setDigit('6'), '7': () => setDigit('7'),
    '8': () => setDigit('8'), '9': () => setDigit('9'),
    a: () => base === 'hex' && setDigit('A'), b: () => base === 'hex' && setDigit('B'),
    c: () => base === 'hex' && setDigit('C'), d: () => base === 'hex' && setDigit('D'),
    e: () => base === 'hex' && setDigit('E'), f: () => base === 'hex' && setDigit('F'),
    enter: compute, '=': compute,
    backspace, escape: clearAll,
  }), [base]) // eslint-disable-line
  useKeyboard(handlers, settings.keyboard)

  const digitSet = base === 'bin' ? ['0', '1']
    : base === 'oct' ? ['0', '1', '2', '3', '4', '5', '6', '7']
    : base === 'dec' ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
    : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F']

  return (
    <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_320px] gap-5">
      <GlassCard className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="pill"><span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulseGlow" /> Programmer</span>
          <div className="glass-soft rounded-full p-1 flex text-xs font-semibold">
            {BITS.map((b) => (
              <button key={b} onClick={() => setBits(b)}
                className={`px-2.5 py-1 rounded-full ${bits === b ? 'neon-btn-accent text-white' : 'opacity-70'}`}>{b}</button>
            ))}
          </div>
        </div>

        {/* Base tabs */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          {Object.entries(BASES).map(([key, b]) => (
            <button key={key} onClick={() => switchBase(key)}
              className={`neon-btn py-2 rounded-xl text-sm ${base === key ? 'neon-btn-accent' : ''}`}>
              {b.name}
            </button>
          ))}
        </div>

        {/* Display */}
        <div className="glass-soft rounded-2xl p-4 mb-4">
          <div className="text-[11px] uppercase tracking-widest opacity-60 mb-1">{BASES[base].name} · {bits}-bit</div>
          <motion.div key={expr} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}
            className="font-mono text-right text-2xl break-all min-h-[1.6em]">
            {expr || '0'}
          </motion.div>
          {error && <div className="text-rose-400 text-sm mt-1 text-right">{error}</div>}
        </div>

        {/* All-base preview */}
        <div className="grid sm:grid-cols-2 gap-2 mb-4">
          {Object.entries(representations).map(([k, v]) => (
            <button key={k} onClick={() => { switchBase(k); copyToClipboard(v) }}
              className="glass-soft rounded-xl px-3 py-2 text-left text-sm font-mono hover:border-accent transition-all">
              <span className="opacity-50 uppercase text-[10px] tracking-widest">{k}</span>
              <div className="truncate">{k === 'bin' ? groupBinary(v) : v}</div>
            </button>
          ))}
        </div>

        {/* Digits */}
        <div className="grid grid-cols-8 gap-2 mb-3">
          {digitSet.map((d) => (
            <CalcKey key={d} label={d} variant="num" onPress={() => setDigit(d)} sound={sound}
              className={digitSet.length <= 2 ? 'col-span-4' : ''} />
          ))}
        </div>

        {/* Bitwise ops */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {[
            { l: 'AND', op: 'AND' }, { l: 'OR', op: 'OR' }, { l: 'XOR', op: 'XOR' },
            { l: 'NOT', op: 'NOT' }, { l: '≪', op: 'SHL' }, { l: '≫', op: 'SHR' },
            { l: '=', op: '=' },
          ].map((o) => (
            <CalcKey key={o.l} label={o.l} variant={o.op === '=' ? 'accent' : 'op'}
              onPress={() => (o.op === '=' ? compute() : o.op === 'NOT' ? (setOp('NOT'), compute()) : setBinOp(o.op))}
              sound={sound} />
          ))}
          <CalcKey label="C" variant="op" onPress={clearAll} sound={sound} />
          <CalcKey label="⌫" variant="op" onPress={backspace} sound={sound} />
        </div>
      </GlassCard>

      <GlassCard className="hidden lg:block">
        <h3 className="font-display font-semibold mb-3">Bitwise Reference</h3>
        <div className="space-y-3 text-sm opacity-85">
          {[
            ['AND', 'Bit set in both'],
            ['OR', 'Bit set in either'],
            ['XOR', 'Bit set in exactly one'],
            ['NOT', 'Invert all bits'],
            ['≪ / ≫', 'Shift bits left / right'],
          ].map(([k, d]) => (
            <div key={k} className="flex gap-3">
              <span className="font-mono text-accent w-16 shrink-0">{k}</span>
              <span>{d}</span>
            </div>
          ))}
        </div>
        <NeonButton className="mt-4 w-full" onClick={() => copyToClipboard(representations[base])}>
          Copy current value
        </NeonButton>
      </GlassCard>
    </div>
  )
}
