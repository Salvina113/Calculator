import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Tooltip, Legend, Filler,
} from 'chart.js'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { useSettings } from '../context/SettingsContext'
import { useSound } from '../hooks/useSound'
import { useHistory } from '../context/HistoryContext'
import { useTheme } from '../context/ThemeContext'
import {
  emi, compoundInterest, simpleInterest, gst, discount, profitLoss,
  convertCurrency, CURRENCIES,
} from '../utils/financial'
import { copyToClipboard } from '../utils/exporters'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

const MODULES = [
  { id: 'emi', label: 'EMI' },
  { id: 'compound', label: 'Compound' },
  { id: 'simple', label: 'Simple Int.' },
  { id: 'gst', label: 'GST' },
  { id: 'discount', label: 'Discount' },
  { id: 'pl', label: 'Profit / Loss' },
  { id: 'currency', label: 'Currency' },
]

function Field({ label, value, onChange, suffix, type = 'number' }) {
  return (
    <label className="block">
      <span className="text-xs opacity-70 mb-1 block">{label}</span>
      <div className="flex items-center glass-soft rounded-xl px-3 py-2.5 focus-within:border-accent transition-all">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-transparent flex-1 outline-none font-mono text-lg"
        />
        {suffix && <span className="text-xs opacity-50 ml-2">{suffix}</span>}
      </div>
    </label>
  )
}

function Stat({ label, value, accent }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-soft rounded-xl px-4 py-3"
    >
      <div className="text-[11px] uppercase tracking-widest opacity-60">{label}</div>
      <div className={`font-mono text-xl font-semibold ${accent ? 'text-accent' : ''}`}>{value}</div>
    </motion.div>
  )
}

export default function FinancialCalculator() {
  const { settings } = useSettings()
  const sound = useSound(settings.sound)
  const { add } = useHistory()
  const { dark } = useTheme()
  const [mod, setMod] = useState('emi')

  // EMI
  const [emiP, setEmiP] = useState('500000')
  const [emiR, setEmiR] = useState('9')
  const [emiY, setEmiY] = useState('5')
  // Compound
  const [cP, setCP] = useState('100000')
  const [cR, setCR] = useState('8')
  const [cY, setCY] = useState('10')
  const [cN, setCN] = useState('12')
  // Simple
  const [sP, setSP] = useState('50000')
  const [sR, setSR] = useState('6')
  const [sY, setSY] = useState('3')
  // GST
  const [gAmt, setGAmt] = useState('2500')
  const [gR, setGR] = useState('18')
  const [gMode, setGMode] = useState('add')
  // Discount
  const [dO, setDO] = useState('1999')
  const [dP, setDP] = useState('25')
  // P/L
  const [plC, setPlC] = useState('1200')
  const [plS, setPlS] = useState('1500')
  // Currency
  const [curAmt, setCurAmt] = useState('100')
  const [curFrom, setCurFrom] = useState('USD')
  const [curTo, setCurTo] = useState('INR')

  const results = useMemo(() => {
    switch (mod) {
      case 'emi': {
        const r = emi({ principal: +emiP, annualRate: +emiR, years: +emiY })
        return {
          stats: [
            { label: 'Monthly EMI', value: fmt(r.emi), accent: true },
            { label: 'Total Interest', value: fmt(r.interest) },
            { label: 'Total Payable', value: fmt(r.total) },
            { label: 'Principal', value: fmt(+emiP) },
          ],
          chart: {
            labels: r.schedule.map((s) => `M${s.month}`),
            datasets: [
              { label: 'Principal', data: r.schedule.map((s) => s.principal), borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.2)', fill: true, tension: 0.35 },
              { label: 'Interest', data: r.schedule.map((s) => s.interest), borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.2)', fill: true, tension: 0.35 },
            ],
          },
          record: `EMI ${emiP} @ ${emiR}% / ${emiY}y = ${fmt(r.emi)}/mo`,
          result: fmt(r.emi),
        }
      }
      case 'compound': {
        const r = compoundInterest({ principal: +cP, annualRate: +cR, years: +cY, compoundsPerYear: +cN })
        return {
          stats: [
            { label: 'Maturity', value: fmt(r.total), accent: true },
            { label: 'Interest', value: fmt(r.interest) },
            { label: 'Invested', value: fmt(r.invested) },
            { label: 'Rate', value: `${cR}%` },
          ],
          chart: null,
          record: `CI ${cP} @ ${cR}% / ${cY}y = ${fmt(r.total)}`,
          result: fmt(r.total),
        }
      }
      case 'simple': {
        const r = simpleInterest({ principal: +sP, annualRate: +sR, years: +sY })
        return {
          stats: [
            { label: 'Interest', value: fmt(r.interest), accent: true },
            { label: 'Total', value: fmt(r.total) },
            { label: 'Principal', value: fmt(+sP) },
            { label: 'Rate', value: `${sR}%` },
          ],
          chart: null,
          record: `SI ${sP} @ ${sR}% / ${sY}y = ${fmt(r.interest)}`,
          result: fmt(r.interest),
        }
      }
      case 'gst': {
        const r = gst({ amount: +gAmt, rate: +gR, mode: gMode })
        return {
          stats: [
            { label: gMode === 'add' ? 'GST Amount' : 'Tax Included', value: fmt(r.tax), accent: true },
            { label: 'Total', value: fmt(r.total) },
            { label: 'Base', value: fmt(r.base) },
            { label: 'Rate', value: `${gR}%` },
          ],
          chart: null,
          record: `GST ${gR}% on ${gAmt} = ${fmt(r.tax)}`,
          result: fmt(r.tax),
        }
      }
      case 'discount': {
        const r = discount({ original: +dO, percent: +dP })
        return {
          stats: [
            { label: 'You Save', value: fmt(r.saved), accent: true },
            { label: 'Final Price', value: fmt(r.final) },
            { label: 'Original', value: fmt(+dO) },
            { label: 'Discount', value: `${dP}%` },
          ],
          chart: null,
          record: `Discount ${dP}% on ${dO} = ${fmt(r.final)}`,
          result: fmt(r.final),
        }
      }
      case 'pl': {
        const r = profitLoss({ cost: +plC, sell: +plS })
        return {
          stats: [
            { label: r.type, value: fmt(Math.abs(r.amount)), accent: r.type === 'Profit' },
            { label: 'Percentage', value: `${fmt(r.percent)}%` },
            { label: 'Cost', value: fmt(+plC) },
            { label: 'Selling', value: fmt(+plS) },
          ],
          chart: null,
          record: `P/L cost ${plC} sell ${plS} = ${r.type} ${fmt(r.amount)}`,
          result: fmt(r.amount),
        }
      }
      case 'currency': {
        const v = convertCurrency(+curAmt, curFrom, curTo)
        return {
          stats: [
            { label: 'Converted', value: `${fmt(v)} ${curTo}`, accent: true },
            { label: 'Amount', value: `${fmt(+curAmt)} ${curFrom}` },
            { label: 'Rate', value: `1 ${curFrom} = ${fmt(convertCurrency(1, curFrom, curTo))} ${curTo}` },
          ],
          chart: null,
          record: `${curAmt} ${curFrom} -> ${fmt(v)} ${curTo}`,
          result: `${fmt(v)} ${curTo}`,
        }
      }
      default: return null
    }
  }, [mod, emiP, emiR, emiY, cP, cR, cY, cN, sP, sR, sY, gAmt, gR, gMode, dO, dP, plC, plS, curAmt, curFrom, curTo])

  const save = () => {
    sound('eq')
    add({ tool: 'Financial', expression: results.record, result: results.result })
  }

  const chartData = results.chart ? {
    labels: results.chart.labels,
    datasets: results.chart.datasets,
  } : null

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: dark ? '#cbd5e1' : '#475569' } } },
    scales: {
      x: { ticks: { color: dark ? '#94a3b8' : '#64748b', maxTicksLimit: 8 }, grid: { color: dark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)' } },
      y: { ticks: { color: dark ? '#94a3b8' : '#64748b' }, grid: { color: dark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)' } },
    },
  }

  return (
    <div className="max-w-5xl mx-auto grid lg:grid-cols-[380px_1fr] gap-5">
      <GlassCard className="p-5">
        <div className="flex flex-wrap gap-1.5 mb-4">
          {MODULES.map((m) => (
            <button key={m.id} onClick={() => { setMod(m.id); sound('op') }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${mod === m.id ? 'neon-btn-accent' : 'neon-btn'}`}>
              {m.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mod}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="space-y-3"
          >
            {mod === 'emi' && (<>
              <Field label="Principal" value={emiP} onChange={setEmiP} suffix="₹" />
              <Field label="Annual Rate" value={emiR} onChange={setEmiR} suffix="%" />
              <Field label="Tenure" value={emiY} onChange={setEmiY} suffix="years" />
            </>)}
            {mod === 'compound' && (<>
              <Field label="Principal" value={cP} onChange={setCP} suffix="₹" />
              <Field label="Annual Rate" value={cR} onChange={setCR} suffix="%" />
              <Field label="Years" value={cY} onChange={setCY} />
              <Field label="Compounds / year" value={cN} onChange={setCN} />
            </>)}
            {mod === 'simple' && (<>
              <Field label="Principal" value={sP} onChange={setSP} suffix="₹" />
              <Field label="Annual Rate" value={sR} onChange={setSR} suffix="%" />
              <Field label="Years" value={sY} onChange={setSY} />
            </>)}
            {mod === 'gst' && (<>
              <Field label="Amount" value={gAmt} onChange={setGAmt} suffix="₹" />
              <Field label="GST Rate" value={gR} onChange={setGR} suffix="%" />
              <div className="glass-soft rounded-xl p-1 flex text-xs font-semibold">
                <button onClick={() => setGMode('add')} className={`flex-1 py-1.5 rounded-lg ${gMode === 'add' ? 'neon-btn-accent text-white' : ''}`}>Add GST</button>
                <button onClick={() => setGMode('remove')} className={`flex-1 py-1.5 rounded-lg ${gMode === 'remove' ? 'neon-btn-accent text-white' : ''}`}>Remove GST</button>
              </div>
            </>)}
            {mod === 'discount' && (<>
              <Field label="Original Price" value={dO} onChange={setDO} suffix="₹" />
              <Field label="Discount %" value={dP} onChange={setDP} suffix="%" />
            </>)}
            {mod === 'pl' && (<>
              <Field label="Cost Price" value={plC} onChange={setPlC} suffix="₹" />
              <Field label="Selling Price" value={plS} onChange={setPlS} suffix="₹" />
            </>)}
            {mod === 'currency' && (<>
              <Field label="Amount" value={curAmt} onChange={setCurAmt} />
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs opacity-70 mb-1 block">From</span>
                  <select value={curFrom} onChange={(e) => setCurFrom(e.target.value)}
                    className="w-full glass-soft rounded-xl px-3 py-2.5 bg-transparent outline-none font-mono">
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs opacity-70 mb-1 block">To</span>
                  <select value={curTo} onChange={(e) => setCurTo(e.target.value)}
                    className="w-full glass-soft rounded-xl px-3 py-2.5 bg-transparent outline-none font-mono">
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
              </div>
            </>)}
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-2 mt-5">
          <NeonButton variant="accent" className="flex-1" onClick={save}>Save to history</NeonButton>
          <NeonButton onClick={() => copyToClipboard(results.result)}>Copy</NeonButton>
        </div>
      </GlassCard>

      <div className="space-y-5">
        <GlassCard className="p-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {results.stats.map((s) => <Stat key={s.label} {...s} />)}
          </div>
        </GlassCard>

        {chartData && (
          <GlassCard className="p-5">
            <h3 className="font-display font-semibold mb-3">Payment breakdown</h3>
            <div className="h-64">
              <Line data={chartData} options={chartOpts} />
            </div>
          </GlassCard>
        )}

        {!chartData && (
          <GlassCard className="p-5">
            <h3 className="font-display font-semibold mb-2">How it works</h3>
            <p className="text-sm opacity-75">
              {mod === 'emi' && 'EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ − 1), where r is the monthly rate and n the number of months.'}
              {mod === 'compound' && 'A = P(1 + r/n)^(nt). Compounding frequency n grows your principal faster.'}
              {mod === 'simple' && 'SI = (P × R × T) / 100. Interest accrues linearly on the principal.'}
              {mod === 'gst' && 'Add: GST = Amount × Rate/100. Remove: Base = Amount / (1 + Rate/100).'}
              {mod === 'discount' && 'Final = Original × (1 − Discount/100). Savings = Original − Final.'}
              {mod === 'pl' && 'P/L = Sell − Cost. Percentage = (P/L) / Cost × 100.'}
              {mod === 'currency' && 'Rates are indicative (relative to USD). For live rates, connect an FX API.'}
            </p>
          </GlassCard>
        )}
      </div>
    </div>
  )
}

function fmt(v) {
  if (!Number.isFinite(v)) return '—'
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(v)
}
