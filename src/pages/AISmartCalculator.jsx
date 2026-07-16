import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { Icon } from '../components/Icons'
import { useSettings } from '../context/SettingsContext'
import { useSound } from '../hooks/useSound'
import { useVoice } from '../hooks/useVoice'
import { useHistory } from '../context/HistoryContext'
import { parseNaturalLanguage, SUGGESTIONS, formulaHints } from '../utils/aiParser'
import { copyToClipboard } from '../utils/exporters'

export default function AISmartCalculator() {
  const { settings } = useSettings()
  const sound = useSound(settings.sound)
  const { add } = useHistory()
  const { listening, supported, start, stop, speak } = useVoice({
    inputEnabled: settings.voiceInput,
    outputEnabled: settings.voiceOutput,
  })

  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [activeSugg, setActiveSugg] = useState(0)
  const inputRef = useRef(null)

  const hints = useMemo(() => formulaHints(query), [query])
  const filteredSuggestions = useMemo(() => {
    if (!query.trim()) return SUGGESTIONS.slice(0, 6)
    const q = query.toLowerCase()
    return SUGGESTIONS.filter((s) => s.toLowerCase().includes(q)).slice(0, 6)
  }, [query])

  const run = (text) => {
    const q = (text || query).trim()
    if (!q) return
    sound('eq')
    const r = parseNaturalLanguage(q)
    setResult({ query: q, ...r })
    if (r.ok) {
      add({ tool: 'AI Smart', expression: q, result: r.display.split('\n')[0], raw: r.value })
      if (settings.voiceOutput) speak(r.display.replace(/\n/g, '. '))
    } else {
      sound('err')
    }
  }

  const onVoice = () => {
    if (listening) { stop(); return }
    setQuery('')
    start(({ text }) => setQuery(text), (finalText) => {
      if (finalText) { setQuery(finalText); run(finalText) }
    })
  }

  useEffect(() => {
    // focus input on mount
    inputRef.current?.focus()
  }, [])

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <GlassCard className="p-5 sm:p-7" glow>
        <div className="flex items-center gap-2 mb-4">
          <div className="grid place-items-center h-10 w-10 rounded-xl neon-btn-accent shadow-neon">
            <Icon.Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg">AI Smart Calculator</h2>
            <p className="text-xs opacity-60">Ask in plain English — math, finance, conversions.</p>
          </div>
        </div>

        {/* Input row */}
        <div className="flex gap-2 items-stretch">
          <div className="flex-1 flex items-center glass-soft rounded-xl px-4 py-3 focus-within:border-accent transition-all">
            <Icon.Search size={18} className="opacity-50 mr-2 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setResult(null); setActiveSugg(0) }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') run()
                if (e.key === 'ArrowDown') { e.preventDefault(); setActiveSugg((i) => Math.min(i + 1, filteredSuggestions.length - 1)) }
                if (e.key === 'ArrowUp') { e.preventDefault(); setActiveSugg((i) => Math.max(i - 1, 0)) }
              }}
              placeholder="What is 15% of 4500?  ·  EMI for 5 lakh loan for 5 years…"
              className="flex-1 bg-transparent outline-none text-base sm:text-lg"
            />
          </div>
          {supported && settings.voiceInput && (
            <NeonButton variant={listening ? 'accent' : 'default'} className="!px-3" onClick={onVoice} title="Voice input">
              <Icon.Mic size={18} className={listening ? 'animate-pulse' : ''} />
            </NeonButton>
          )}
          <NeonButton variant="accent" onClick={() => run()}>Ask</NeonButton>
        </div>

        {/* Live suggestions */}
        <AnimatePresence>
          {filteredSuggestions.length > 0 && !result && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 space-y-1"
            >
              {filteredSuggestions.map((s, i) => (
                <button
                  key={s}
                  onMouseEnter={() => setActiveSugg(i)}
                  onClick={() => { setQuery(s); run(s) }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2
                    ${i === activeSugg ? 'bg-[rgb(var(--accent)/0.12)] border border-[rgb(var(--accent)/0.3)]' : 'hover:bg-[rgb(var(--glass-bg)/0.4)]'}`}
                >
                  <Icon.Sparkles size={14} className="opacity-50 shrink-0" />
                  <span className="truncate">{s}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Formula hints */}
        <AnimatePresence>
          {hints.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 flex flex-wrap gap-2">
              {hints.map((h) => (
                <div key={h.formula} className="pill flex-col items-start gap-0.5 !py-1.5 max-w-full">
                  <span className="font-mono text-[11px] text-accent">{h.formula}</span>
                  {h.where && <span className="text-[10px] opacity-60">{h.where}</span>}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.query + (result.ok ? 'ok' : 'err')}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <GlassCard className="p-5" glow={result.ok}>
              {result.ok ? (
                <>
                  <div className="text-xs opacity-60 mb-1">You asked</div>
                  <div className="font-mono text-sm mb-4 opacity-90">{result.query}</div>
                  <div className="glass-soft rounded-xl px-4 py-3">
                    <div className="text-[11px] uppercase tracking-widest opacity-60 mb-1">{result.kind}</div>
                    <div className="font-mono text-lg sm:text-xl text-accent font-semibold whitespace-pre-line">
                      {result.display}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <NeonButton onClick={() => copyToClipboard(result.display.split('\n')[0])}>
                      <span className="inline-flex items-center gap-1.5"><Icon.Copy size={14} /> Copy</span>
                    </NeonButton>
                    {settings.voiceOutput && (
                      <NeonButton onClick={() => speak(result.display.replace(/\n/g, '. '))}>
                        <span className="inline-flex items-center gap-1.5"><Icon.Mic size={14} /> Read aloud</span>
                    </NeonButton>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-3">
                  <div className="grid place-items-center h-8 w-8 rounded-lg bg-rose-500/15 text-rose-400 shrink-0">!</div>
                  <div>
                    <div className="font-semibold mb-1">Couldn't parse that</div>
                    <div className="text-sm opacity-75">{result.error}</div>
                    <div className="text-xs opacity-60 mt-2">Try one of the suggestions, or rephrase. Examples: "sqrt 144", "25 * (3+4)", "GST 18% on 2500".</div>
                  </div>
                </div>
              )}
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
