import { useMemo } from 'react'
import { motion } from 'framer-motion'
import Display from '../components/Display'
import CalcKey from '../components/CalcKey'
import GlassCard from '../components/GlassCard'
import { useCalculator } from '../hooks/useCalculator'
import { useKeyboard } from '../hooks/useKeyboard'
import { useSettings } from '../context/SettingsContext'
import { copyToClipboard } from '../utils/exporters'

const GRID = [
  ['C', 'op', { v: '(', l: '(', s: 'fn' }, { v: ')', l: ')', s: 'fn' }, { v: '/', l: '÷', s: 'op' }],
  [{ v: '7', s: 'num' }, { v: '8', s: 'num' }, { v: '9', s: 'num' }, { v: '*', l: '×', s: 'op' }, { v: '%', l: '%', s: 'op' }],
  [{ v: '4', s: 'num' }, { v: '5', s: 'num' }, { v: '6', s: 'num' }, { v: '-', l: '−', s: 'op' }, { v: 'sqrt(', l: '√', s: 'fn' }],
  [{ v: '1', s: 'num' }, { v: '2', s: 'num' }, { v: '3', s: 'num' }, { v: '+', l: '+', s: 'op' }, { v: '^', l: 'xʸ', s: 'fn' }],
  [{ v: '0', s: 'num', wide: true }, { v: '.', s: 'num' }, { v: '=', l: '=', s: 'accent' }],
]

export default function StandardCalculator() {
  const { settings } = useSettings()
  const { expr, push, clear, back, equals, result, error, preview, sound } = useCalculator({ tool: 'Standard' })

  const handlers = useMemo(() => ({
    '0': () => push('0'), '1': () => push('1'), '2': () => push('2'), '3': () => push('3'),
    '4': () => push('4'), '5': () => push('5'), '6': () => push('6'), '7': () => push('7'),
    '8': () => push('8'), '9': () => push('9'),
    '.': () => push('.'), '+': () => push('+'), '-': () => push('-'),
    '*': () => push('*'), '/': () => push('/'), '%': () => push('%'),
    '^': () => push('^'), '(': () => push('('), ')': () => push(')'),
    enter: equals, '=': equals,
    backspace: back, escape: clear, c: clear, delete: back,
  }), [push, back, equals, clear])
  useKeyboard(handlers, settings.keyboard)

  const handleKey = (entry) => {
    if (entry.v === 'C') return clear()
    if (entry.v === '=') return equals()
    push(entry.v)
  }

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-5 max-w-5xl mx-auto">
      <GlassCard className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="pill"><span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulseGlow" /> Standard</span>
          <div className="flex gap-2">
            <motion.button whileTap={{ scale: 0.9 }} onClick={back} className="neon-btn h-8 px-3 rounded-lg text-sm">⌫</motion.button>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => copyToClipboard(result || preview.replace('= ', ''))} className="neon-btn h-8 px-3 rounded-lg text-sm">Copy</motion.button>
          </div>
        </div>

        <Display expression={expr} preview={preview} result={result} error={error} mode="Standard" />

        <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-2.5">
          {GRID.flat().map((entry, i) => {
            const label = entry.l || entry.v
            return (
              <CalcKey
                key={i}
                label={label}
                variant={entry.s}
                wide={entry.wide}
                onPress={() => handleKey(entry)}
                sound={sound}
              />
            )
          })}
        </div>
      </GlassCard>

      <GlassCard className="hidden lg:block">
        <h3 className="font-display font-semibold mb-3">Quick Tips</h3>
        <ul className="space-y-2.5 text-sm opacity-80">
          <li className="flex gap-2"><span className="text-accent font-mono">⌨</span> Use your keyboard — digits, + − * / , Enter, Backspace, Esc.</li>
          <li className="flex gap-2"><span className="text-accent font-mono">%</span> Percentage: <code>200 % 9</code> = 200 mod 9; use <code>15% of 4500</code> in AI tab.</li>
          <li className="flex gap-2"><span className="text-accent font-mono">√</span> Square root and <code>xʸ</code> power are available inline.</li>
          <li className="flex gap-2"><span className="text-accent font-mono">()</span> Parentheses nest freely.</li>
        </ul>
      </GlassCard>
    </div>
  )
}
