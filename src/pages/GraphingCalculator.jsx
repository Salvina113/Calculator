import { useMemo, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Tooltip, Legend,
} from 'chart.js'
import zoomPlugin from 'chartjs-plugin-zoom'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { useSettings } from '../context/SettingsContext'
import { useSound } from '../hooks/useSound'
import { useHistory } from '../context/HistoryContext'
import { useTheme } from '../context/ThemeContext'
import { compileFunction, sample, niceBounds } from '../utils/graphing'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, zoomPlugin)

const PRESETS = [
  { label: 'sin(x)', expr: 'sin(x)' },
  { label: 'x²', expr: 'x^2' },
  { label: 'x³ − 3x', expr: 'x^3 - 3*x' },
  { label: '1/x', expr: '1/x' },
  { label: 'eˣ', expr: 'exp(x)' },
  { label: 'ln(x)', expr: 'ln(x)' },
  { label: '√x', expr: 'sqrt(x)' },
  { label: 'tan(x)', expr: 'tan(x)' },
]

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#f43f5e', '#8b5cf6']

export default function GraphingCalculator() {
  const { settings } = useSettings()
  const sound = useSound(settings.sound)
  const { add } = useHistory()
  const { dark } = useTheme()
  const chartRef = useRef(null)

  const [funcs, setFuncs] = useState([
    { id: 1, expr: 'sin(x)', visible: true, color: COLORS[0] },
    { id: 2, expr: 'x^2 / 10', visible: true, color: COLORS[1] },
  ])
  const [xMin, setXMin] = useState(-10)
  const [xMax, setXMax] = useState(10)

  const compiled = useMemo(() => {
    return funcs.map((f) => {
      if (!f.visible || !f.expr.trim()) return null
      try { return { ...f, fn: compileFunction(f.expr) } }
      catch (e) { return { ...f, error: e.message } }
    })
  }, [funcs])

  const data = useMemo(() => {
    const points = settings.graphPoints
    const step = (xMax - xMin) / (points - 1)
    const labels = []
    for (let i = 0; i < points; i++) labels.push(+(xMin + i * step).toFixed(3))
    const datasets = compiled
      .filter(Boolean)
      .filter((f) => f.fn)
      .map((f) => {
        const s = sample(f.fn, xMin, xMax, points)
        return {
          label: `y = ${f.expr}`,
          data: s.ys.map((y) => (Number.isFinite(y) ? y : null)),
          borderColor: f.color,
          backgroundColor: f.color + '33',
          pointRadius: 0,
          borderWidth: 2,
          tension: 0.1,
          spanGaps: false,
        }
      })
    return { labels, datasets }
  }, [compiled, xMin, xMax, settings.graphPoints])

  const yBounds = useMemo(() => {
    let lo = Infinity, hi = -Infinity
    for (const ds of data.datasets) {
      for (const y of ds.data) {
        if (y !== null && Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y) }
      }
    }
    if (!Number.isFinite(lo)) return { min: -10, max: 10 }
    if (lo === hi) return { min: lo - 1, max: hi + 1 }
    const pad = (hi - lo) * 0.1
    return { min: lo - pad, max: hi + pad }
  }, [data])

  const updateFunc = (id, patch) => setFuncs((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)))
  const addFunc = () => setFuncs((fs) => [...fs, { id: Date.now(), expr: '', visible: true, color: COLORS[fs.length % COLORS.length] }])
  const removeFunc = (id) => setFuncs((fs) => fs.filter((f) => f.id !== id))

  const resetZoom = () => chartRef.current?.resetZoom()

  const save = () => {
    sound('eq')
    const visible = funcs.filter((f) => f.visible && f.expr)
    add({ tool: 'Graphing', expression: visible.map((f) => `y=${f.expr}`).join(', '), result: `${visible.length} plot(s)` })
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'nearest', intersect: false },
    plugins: {
      legend: { labels: { color: dark ? '#cbd5e1' : '#475569', font: { size: 11 } } },
      tooltip: { callbacks: { title: (items) => `x = ${items[0].label}`, label: (c) => `${c.dataset.label} = ${c.formattedValue}` } },
      zoom: {
        pan: { enabled: true, mode: 'xy' },
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: 'xy',
        },
      },
    },
    scales: {
      x: { type: 'linear', min: xMin, max: xMax, ticks: { color: dark ? '#94a3b8' : '#64748b', maxTicksLimit: 11 }, grid: { color: dark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)' } },
      y: { min: yBounds.min, max: yBounds.max, ticks: { color: dark ? '#94a3b8' : '#64748b' }, grid: { color: dark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)' } },
    },
  }

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-[340px_1fr] gap-5">
      <GlassCard className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold">Functions</h3>
          <NeonButton variant="accent" className="!py-1.5 !px-3 text-sm" onClick={addFunc}>+ Add</NeonButton>
        </div>

        <div className="space-y-3">
          {funcs.map((f) => {
            const comp = compiled.find((c) => c?.id === f.id)
            return (
              <div key={f.id} className="glass-soft rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="h-3 w-3 rounded-full shrink-0" style={{ background: f.color, boxShadow: `0 0 8px ${f.color}` }} />
                  <input
                    value={f.expr}
                    onChange={(e) => updateFunc(f.id, { expr: e.target.value })}
                    placeholder="e.g. sin(x)"
                    className="flex-1 bg-transparent outline-none font-mono text-sm"
                  />
                  <button onClick={() => updateFunc(f.id, { visible: !f.visible })}
                    className={`text-xs px-2 py-1 rounded-md ${f.visible ? 'neon-btn-accent' : 'neon-btn'}`}>
                    {f.visible ? 'ON' : 'OFF'}
                  </button>
                  <button onClick={() => removeFunc(f.id)} className="text-rose-400 text-xs px-1">×</button>
                </div>
                {comp?.error && <div className="text-rose-400 text-xs">{comp.error}</div>}
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <label className="block">
            <span className="text-xs opacity-70 mb-1 block">x min</span>
            <input type="number" value={xMin} onChange={(e) => setXMin(+e.target.value)}
              className="w-full glass-soft rounded-lg px-3 py-2 bg-transparent outline-none font-mono text-sm" />
          </label>
          <label className="block">
            <span className="text-xs opacity-70 mb-1 block">x max</span>
            <input type="number" value={xMax} onChange={(e) => setXMax(+e.target.value)}
              className="w-full glass-soft rounded-lg px-3 py-2 bg-transparent outline-none font-mono text-sm" />
          </label>
        </div>

        <div className="mt-4">
          <div className="text-xs opacity-70 mb-2">Quick presets</div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button key={p.label} onClick={() => updateFunc(funcs[funcs.length - 1]?.id, { expr: p.expr })}
                className="pill hover:border-accent transition-all">{p.label}</button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 mt-5">
          <NeonButton variant="accent" className="flex-1" onClick={save}>Save plot</NeonButton>
          <NeonButton onClick={resetZoom}>Reset zoom</NeonButton>
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="pill"><span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulseGlow" /> Scroll to zoom · drag to pan</span>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[420px] sm:h-[520px]">
          <Line ref={chartRef} data={data} options={options} />
        </motion.div>
      </GlassCard>
    </div>
  )
}
