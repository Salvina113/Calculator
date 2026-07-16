import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { useSettings } from '../context/SettingsContext'
import { useSound } from '../hooks/useSound'
import { useHistory } from '../context/HistoryContext'
import { CATEGORIES, convert } from '../utils/converters'
import { copyToClipboard } from '../utils/exporters'

const CAT_KEYS = Object.keys(CATEGORIES)

const CAT_ICONS = {
  length: '📏', weight: '⚖️', temperature: '🌡️', area: '🗺️',
  speed: '🚀', volume: '🧪', time: '⏱️',
}

export default function UnitConverter() {
  const { settings } = useSettings()
  const sound = useSound(settings.sound)
  const { add } = useHistory()
  const [cat, setCat] = useState('length')
  const [value, setValue] = useState('1')
  const [from, setFrom] = useState('m')
  const [to, setTo] = useState('km')

  const units = CATEGORIES[cat].units
  const unitKeys = Object.keys(units)

  const result = useMemo(() => {
    const v = parseFloat(value)
    if (Number.isNaN(v)) return null
    return convert(cat, v, from, to)
  }, [cat, value, from, to])

  // reset selection when category changes
  const switchCat = (c) => {
    setCat(c)
    const keys = Object.keys(CATEGORIES[c].units)
    setFrom(keys[0])
    setTo(keys[1] || keys[0])
    sound('op')
  }

  const swap = () => {
    setFrom(to); setTo(from); sound('op')
  }

  const save = () => {
    if (result === null) return
    sound('eq')
    add({ tool: 'Converter', expression: `${value} ${from} → ${to}`, result: `${(+result.toFixed(6))} ${to}` })
  }

  return (
    <div className="max-w-5xl mx-auto grid lg:grid-cols-[300px_1fr] gap-5">
      <GlassCard className="p-4">
        <h3 className="font-display font-semibold mb-3 text-sm uppercase tracking-wider opacity-70">Categories</h3>
        <div className="grid grid-cols-2 gap-2">
          {CAT_KEYS.map((c) => (
            <button key={c} onClick={() => switchCat(c)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all ${cat === c ? 'neon-btn-accent' : 'neon-btn'}`}>
              <span>{CAT_ICONS[c]}</span>
              <span className="truncate">{CATEGORIES[c].label}</span>
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="space-y-5">
        <GlassCard className="p-5">
          <AnimatePresence mode="wait">
            <motion.div key={cat} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
                <label className="block">
                  <span className="text-xs opacity-70 mb-1 block">From</span>
                  <div className="flex gap-2">
                    <input type="number" value={value} onChange={(e) => setValue(e.target.value)}
                      className="flex-1 glass-soft rounded-xl px-3 py-3 bg-transparent outline-none font-mono text-lg" />
                    <select value={from} onChange={(e) => setFrom(e.target.value)}
                      className="glass-soft rounded-xl px-3 py-3 bg-transparent outline-none font-mono w-28">
                      {unitKeys.map((k) => <option key={k} value={k}>{units[k].name}</option>)}
                    </select>
                  </div>
                </label>
                <button onClick={swap} className="neon-btn h-11 w-11 rounded-xl grid place-items-center self-center mb-1">⇄</button>
                <label className="block">
                  <span className="text-xs opacity-70 mb-1 block">To</span>
                  <div className="flex gap-2">
                    <div className="flex-1 glass-soft rounded-xl px-3 py-3 font-mono text-lg text-accent font-semibold overflow-x-auto">
                      {result === null ? '—' : (+result.toFixed(8))}
                    </div>
                    <select value={to} onChange={(e) => setTo(e.target.value)}
                      className="glass-soft rounded-xl px-3 py-3 bg-transparent outline-none font-mono w-28">
                      {unitKeys.map((k) => <option key={k} value={k}>{units[k].name}</option>)}
                    </select>
                  </div>
                </label>
              </div>

              <div className="flex gap-2 mt-5">
                <NeonButton variant="accent" onClick={save}>Save result</NeonButton>
                <NeonButton onClick={() => result !== null && copyToClipboard(`${(+result.toFixed(8))} ${to}`)}>Copy</NeonButton>
              </div>
            </motion.div>
          </AnimatePresence>
        </GlassCard>

        {/* Quick reference table */}
        <GlassCard className="p-5">
          <h3 className="font-display font-semibold mb-3">Quick reference — 1 {units[from]?.name}</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {unitKeys.filter((k) => k !== from).map((k) => {
              const v = convert(cat, 1, from, k)
              return (
                <button key={k} onClick={() => { setTo(k); copyToClipboard(`${(+v.toFixed(8))} ${k}`) }}
                  className="glass-soft rounded-xl px-3 py-2.5 text-left text-sm hover:border-accent transition-all">
                  <div className="opacity-60 text-xs">{units[k].name}</div>
                  <div className="font-mono font-semibold">{(+v.toFixed(8))} {k}</div>
                </button>
              )
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
