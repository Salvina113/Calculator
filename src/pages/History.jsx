import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { Icon } from '../components/Icons'
import { useHistory } from '../context/HistoryContext'
import { useSettings } from '../context/SettingsContext'
import { useSound } from '../hooks/useSound'
import { formatTime, classNames } from '../utils/format'
import { exportCSV, exportPDF, copyToClipboard } from '../utils/exporters'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'favorite', label: 'Favorites' },
]

export default function History() {
  const { items, remove, togglePin, toggleFavorite, clear } = useHistory()
  const { settings } = useSettings()
  const sound = useSound(settings.sound)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [copied, setCopied] = useState(null)

  const filtered = useMemo(() => {
    let list = items
    if (filter === 'pinned') list = list.filter((i) => i.pinned)
    if (filter === 'favorite') list = list.filter((i) => i.favorite)
    if (q.trim()) {
      const s = q.toLowerCase()
      list = list.filter((i) =>
        (i.expression || '').toLowerCase().includes(s) ||
        String(i.result || '').toLowerCase().includes(s) ||
        (i.tool || '').toLowerCase().includes(s))
    }
    return [...list].sort((a, b) => (b.pinned - a.pinned) || (b.at - a.at))
  }, [items, filter, q])

  const doCopy = async (id, text) => {
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopied(id)
      sound('eq')
      setTimeout(() => setCopied(null), 1200)
    }
  }

  const counts = useMemo(() => ({
    all: items.length,
    pinned: items.filter((i) => i.pinned).length,
    favorite: items.filter((i) => i.favorite).length,
  }), [items])

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <GlassCard className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="flex-1 flex items-center glass-soft rounded-xl px-3 py-2.5">
            <Icon.Search size={16} className="opacity-50 mr-2 shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search history…"
              className="flex-1 bg-transparent outline-none text-sm" />
            {q && <button onClick={() => setQ('')} className="opacity-50 hover:opacity-100"><Icon.Close size={14} /></button>}
          </div>
          <div className="flex gap-2">
            <NeonButton onClick={() => exportCSV(filtered)} className="!py-2 text-sm">
              <span className="inline-flex items-center gap-1.5"><Icon.Download size={14} /> CSV</span>
            </NeonButton>
            <NeonButton onClick={() => exportPDF(filtered)} className="!py-2 text-sm">
              <span className="inline-flex items-center gap-1.5"><Icon.Download size={14} /> PDF</span>
            </NeonButton>
            {items.length > 0 && (
              <NeonButton variant="danger" onClick={() => { if (confirm('Clear all history?')) { clear(); sound('err') } }}
                className="!py-2 text-sm">
                <span className="inline-flex items-center gap-1.5"><Icon.Trash size={14} /></span>
              </NeonButton>
            )}
          </div>
        </div>

        <div className="flex gap-1.5 mt-3">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={classNames('px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                filter === f.id ? 'neon-btn-accent' : 'neon-btn')}>
              {f.label} <span className="opacity-60">{counts[f.id]}</span>
            </button>
          ))}
        </div>
      </GlassCard>

      {filtered.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <Icon.History size={40} className="mx-auto opacity-30 mb-3" />
          <p className="opacity-60">{items.length === 0 ? 'No calculations yet — your history will appear here.' : 'No results match your search.'}</p>
        </GlassCard>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence>
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={classNames('glass p-3.5 flex items-center gap-3', item.pinned && 'border-accent/40 shadow-neon')}
              >
                <div className="flex flex-col gap-1 shrink-0">
                  <button onClick={() => { togglePin(item.id); sound('tap') }}
                    className={classNames('p-1 rounded-md transition-all', item.pinned ? 'text-accent' : 'opacity-40 hover:opacity-90')}
                    title="Pin">
                    <Icon.Pin size={16} />
                  </button>
                  <button onClick={() => { toggleFavorite(item.id); sound('tap') }}
                    className={classNames('p-1 rounded-md transition-all', item.favorite ? 'text-amber-400' : 'opacity-40 hover:opacity-90')}
                    title="Favorite">
                    <Icon.Star size={16} />
                  </button>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="pill !py-0.5 !text-[10px]">{item.tool}</span>
                    <span className="text-[11px] opacity-50">{formatTime(item.at)}</span>
                  </div>
                  <div className="font-mono text-sm opacity-80 truncate">{item.expression}</div>
                  <div className="font-mono text-base text-accent font-semibold truncate">= {item.result}</div>
                </div>

                <div className="flex flex-col gap-1 shrink-0">
                  <button onClick={() => doCopy(item.id, item.result)}
                    className="p-1.5 rounded-md hover:bg-[rgb(var(--accent)/0.12)] transition-all"
                    title="Copy result">
                    {copied === item.id ? <Icon.Check size={16} className="text-accent" /> : <Icon.Copy size={16} className="opacity-60" />}
                  </button>
                  <button onClick={() => { remove(item.id); sound('err') }}
                    className="p-1.5 rounded-md hover:bg-rose-500/15 text-rose-400/70 hover:text-rose-400 transition-all"
                    title="Delete">
                    <Icon.Trash size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
