import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Display from '../components/Display'
import CalcKey from '../components/CalcKey'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { useCalculator } from '../hooks/useCalculator'
import { useKeyboard } from '../hooks/useKeyboard'
import { useSettings } from '../context/SettingsContext'
import { copyToClipboard } from '../utils/exporters'

const ROWS = [
  [
    { v: 'sin(', l: 'sin' }, { v: 'cos(', l: 'cos' }, { v: 'tan(', l: 'tan' },
    { v: 'pi', l: 'π' }, { v: 'e', l: 'e' }, { v: '^', l: 'xʸ' },
  ],
  [
    { v: 'asin(', l: 'sin⁻¹' }, { v: 'acos(', l: 'cos⁻¹' }, { v: 'atan(', l: 'tan⁻¹' },
    { v: 'log(', l: 'log' }, { v: 'ln(', l: 'ln' }, { v: 'exp(', l: 'eˣ' },
  ],
  [
    { v: 'sinh(', l: 'sinh' }, { v: 'cosh(', l: 'cosh' }, { v: 'tanh(', l: 'tanh' },
    { v: 'sqrt(', l: '√' }, { v: 'cbrt(', l: '∛' }, { v: '!', l: 'x!' },
  ],
  [
    { v: '(', l: '(' }, { v: ')', l: ')' }, { v: 'abs(', l: '|x|' },
    { v: 'log2(', l: 'log₂' }, { v: 'floor(', l: '⌊x⌋' }, { v: 'round(', l: 'round' },
  ],
]

const NUMPAD = [
  ['C', { v: '7', s: 'num' }, { v: '8', s: 'num' }, { v: '9', s: 'num' }, { v: '/', l: '÷', s: 'op' }],
  ['⌫', { v: '4', s: 'num' }, { v: '5', s: 'num' }, { v: '6', s: 'num' }, { v: '*', l: '×', s: 'op' }],
  ['%', { v: '1', s: 'num' }, { v: '2', s: 'num' }, { v: '3', s: 'num' }, { v: '-', l: '−', s: 'op' }],
  ['0', { v: '0', s: 'num' }, { v: '.', s: 'num' }, { v: '=', l: '=', s: 'accent' }, { v: '+', l: '+', s: 'op' }],
]

export default function ScientificCalculator() {
  const { settings } = useSettings()
  const [degree, setDegree] = useState(true)
  const { expr, push, clear, back, equals, result, error, preview, sound } = useCalculator({ tool: 'Scientific', degree })

  const handlers = useMemo(() => ({
    '0': () => push('0'), '1': () => push('1'), '2': () => push('2'), '3': () => push('3'),
    '4': () => push('4'), '5': () => push('5'), '6': () => push('6'), '7': () => push('7'),
    '8': () => push('8'), '9': () => push('9'),
    '.': () => push('.'), '+': () => push('+'), '-': () => push('-'),
    '*': () => push('*'), '/': () => push('/'), '%': () => push('%'),
    '^': () => push('^'), '(': () => push('('), ')': () => push(')'),
    enter: equals, '=': equals, backspace: back, escape: clear,
  }), [push, back, equals, clear])
  useKeyboard(handlers, settings.keyboard)

  const onNum = (entry) => {
    if (entry === 'C') return clear()
    if (entry === '⌫') return back()
    if (entry === '=') return equals()
    if (entry === '%') return push('%')
    if (entry === '0') return push('0')
    push(entry.v)
  }

  return (
    <div className="max-w-5xl mx-auto">
      <GlassCard className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="pill"><span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulseGlow" /> Scientific</span>
          <div className="flex items-center gap-2">
            <div className="glass-soft rounded-full p-1 flex text-xs font-semibold">
              <button
                onClick={() => setDegree(true)}
                className={`px-3 py-1 rounded-full transition-all ${degree ? 'neon-btn-accent text-white' : 'opacity-70'}`}
              >DEG</button>
              <button
                onClick={() => setDegree(false)}
                className={`px-3 py-1 rounded-full transition-all ${!degree ? 'neon-btn-accent text-white' : 'opacity-70'}`}
              >RAD</button>
            </div>
            <NeonButton variant="ghost" className="!py-1.5 !px-3 text-sm" onClick={() => copyToClipboard(result || preview.replace('= ', ''))}>Copy</NeonButton>
          </div>
        </div>

        <Display expression={expr} preview={preview} result={result} error={error} degree={degree} mode="Scientific" />

        <div className="mt-4 grid md:grid-cols-2 gap-3">
          {/* Scientific functions */}
          <div className="grid grid-cols-6 gap-2">
            {ROWS.flat().map((k, i) => (
              <CalcKey key={i} label={k.l} variant="fn" onPress={() => push(k.v)} sound={sound} />
            ))}
          </div>
          {/* Numpad */}
          <div className="grid grid-cols-5 gap-2">
            {NUMPAD.flat().map((entry, i) => {
              if (['C', '⌫', '%', '0'].includes(entry)) {
                const map = { C: 'C', '⌫': '⌫', '%': '%', '0': '0' }
                return <CalcKey key={i} label={map[entry]} variant="op" onPress={() => onNum(entry)} sound={sound} />
              }
              return <CalcKey key={i} label={entry.l || entry.v} variant={entry.s} onPress={() => onNum(entry)} sound={sound} />
            })}
          </div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 text-xs opacity-60"
        >
          Tip: trig functions use {degree ? 'degrees' : 'radians'}. Switch DEG/RAD above. Factorial: <code>5!</code>. Hyperbolic: sinh, cosh, tanh.
        </motion.p>
      </GlassCard>
    </div>
  )
}
