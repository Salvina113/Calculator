import { motion } from 'framer-motion'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import { Icon } from '../components/Icons'
import { useTheme } from '../context/ThemeContext'
import { useSettings } from '../context/SettingsContext'
import { classNames } from '../utils/format'

function Toggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)}
      className={classNames('relative h-7 w-12 rounded-full transition-all', on ? 'neon-btn-accent' : 'neon-btn')}>
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={classNames('absolute top-1 h-5 w-5 rounded-full bg-white shadow', on ? 'left-6' : 'left-1')}
      />
    </button>
  )
}

function Row({ title, desc, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[rgb(var(--glass-border)/0.1)] last:border-0">
      <div className="min-w-0">
        <div className="font-medium text-sm">{title}</div>
        {desc && <div className="text-xs opacity-60 mt-0.5">{desc}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export default function Settings() {
  const { dark, toggleDark, accentKey, setAccentKey, accents } = useTheme()
  const { settings, update, reset } = useSettings()

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <GlassCard className="p-5">
        <h3 className="font-display font-semibold mb-1">Appearance</h3>
        <p className="text-xs opacity-60 mb-4">Theme and accent color.</p>

        <Row title="Dark mode" desc="Switch between light and dark themes.">
          <Toggle on={dark} onChange={toggleDark} />
        </Row>

        <div className="py-4">
          <div className="font-medium text-sm mb-2">Accent color</div>
          <div className="flex flex-wrap gap-3">
            {Object.entries(accents).map(([key, a]) => (
              <button key={key} onClick={() => setAccentKey(key)}
                className="flex flex-col items-center gap-1.5 group">
                <span
                  className="h-9 w-9 rounded-full transition-transform group-hover:scale-110"
                  style={{
                    background: `rgb(${a.accent})`,
                    boxShadow: accentKey === key ? `0 0 0 3px rgb(${a.accent} / 0.35), 0 0 16px rgb(${a.accent} / 0.6)` : '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                />
                <span className={classNames('text-[11px]', accentKey === key ? 'text-accent font-semibold' : 'opacity-60')}>{a.name}</span>
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-display font-semibold mb-1">Audio & Voice</h3>
        <p className="text-xs opacity-60 mb-2">Feedback and voice features.</p>

        <Row title="Button sounds" desc="Subtle click feedback on key presses.">
          <Toggle on={settings.sound} onChange={(v) => update({ sound: v })} />
        </Row>
        <Row title="Voice input" desc="Microphone support in the AI calculator (Web Speech API).">
          <Toggle on={settings.voiceInput} onChange={(v) => update({ voiceInput: v })} />
        </Row>
        <Row title="Voice output" desc="Read results aloud using speech synthesis.">
          <Toggle on={settings.voiceOutput} onChange={(v) => update({ voiceOutput: v })} />
        </Row>
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="font-display font-semibold mb-1">Experience</h3>
        <p className="text-xs opacity-60 mb-2">Interface behavior and precision.</p>

        <Row title="Keyboard shortcuts" desc="Type and use Enter, Backspace, Esc on calculators.">
          <Toggle on={settings.keyboard} onChange={(v) => update({ keyboard: v })} />
        </Row>
        <Row title="Animated particles" desc="Background particle network. Disable on low-power devices.">
          <Toggle on={settings.particles} onChange={(v) => update({ particles: v })} />
        </Row>
        <Row title="Decimal precision" desc="Number of digits in results.">
          <select value={settings.precision} onChange={(e) => update({ precision: +e.target.value })}
            className="glass-soft rounded-lg px-3 py-2 bg-transparent outline-none text-sm">
            {[4, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </Row>
        <Row title="Graph resolution" desc="Sample points for plotted functions.">
          <select value={settings.graphPoints} onChange={(e) => update({ graphPoints: +e.target.value })}
            className="glass-soft rounded-lg px-3 py-2 bg-transparent outline-none text-sm">
            {[100, 200, 400, 800].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </Row>
      </GlassCard>

      <div className="flex justify-end">
        <NeonButton variant="danger" onClick={() => { reset(); localStorage.removeItem('nc_history') }}>
          <span className="inline-flex items-center gap-1.5"><Icon.Trash size={14} /> Reset all settings</span>
        </NeonButton>
      </div>
    </div>
  )
}
