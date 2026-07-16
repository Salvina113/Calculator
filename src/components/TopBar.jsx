import { Icon } from './Icons'
import { useTheme } from '../context/ThemeContext'
import { useSettings } from '../context/SettingsContext'
import NeonButton from './NeonButton'
import { motion } from 'framer-motion'

export default function TopBar({ title, subtitle, onMenu, actions }) {
  const { dark, toggleDark, accent, accentKey, setAccentKey, accents } = useTheme()
  const { settings, update } = useSettings()

  return (
    <header className="sticky top-0 z-30 px-4 sm:px-6 py-3 backdrop-blur-xl bg-[rgb(var(--glass-bg)/0.5)] border-b border-[rgb(var(--glass-border)/0.1)]">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} className="lg:hidden neon-btn h-9 w-9 grid place-items-center rounded-lg">
          <Icon.Menu size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-display font-bold text-lg sm:text-xl truncate">{title}</h1>
          {subtitle && <p className="text-xs opacity-60 truncate">{subtitle}</p>}
        </div>

        {/* Accent picker */}
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-1.5 glass-soft rounded-full">
          {Object.entries(accents).map(([key, a]) => (
            <button
              key={key}
              onClick={() => setAccentKey(key)}
              title={a.name}
              className="h-5 w-5 rounded-full transition-transform hover:scale-110"
              style={{
                background: `rgb(${a.accent})`,
                boxShadow: accentKey === key ? `0 0 0 2px rgb(${a.accent} / 0.9), 0 0 10px rgb(${a.accent} / 0.7)` : 'none',
              }}
            />
          ))}
        </div>

        {/* Sound toggle */}
        <NeonButton
          variant="ghost"
          className="h-9 w-9 !p-0 grid place-items-center rounded-lg"
          onClick={() => update({ sound: !settings.sound })}
          title={settings.sound ? 'Sound on' : 'Sound off'}
        >
          {settings.sound ? <Icon.Volume size={16} /> : <Icon.Mute size={16} />}
        </NeonButton>

        {/* Voice output toggle */}
        <NeonButton
          variant="ghost"
          className="hidden sm:grid h-9 w-9 !p-0 place-items-center rounded-lg"
          onClick={() => update({ voiceOutput: !settings.voiceOutput })}
          title="Voice output"
        >
          <Icon.Mic size={16} className={settings.voiceOutput ? 'text-accent' : ''} />
        </NeonButton>

        {/* Dark mode */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleDark}
          className="neon-btn h-9 w-9 grid place-items-center rounded-lg"
          title={dark ? 'Light mode' : 'Dark mode'}
        >
          {dark ? <Icon.Sun size={16} /> : <Icon.Moon size={16} />}
        </motion.button>

        {actions}
      </div>
    </header>
  )
}
