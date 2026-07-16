import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const DEFAULTS = {
  sound: false,
  voiceOutput: false,
  voiceInput: true,
  keyboard: true,
  particles: true,
  precision: 10,
  graphPoints: 200,
  graphWidth: 4,
}

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('nc_settings') || '{}') }
    } catch {
      return DEFAULTS
    }
  })

  useEffect(() => {
    localStorage.setItem('nc_settings', JSON.stringify(settings))
  }, [settings])

  const update = useCallback(
    (patch) => setSettings((s) => ({ ...s, ...patch })),
    [],
  )

  const reset = useCallback(() => setSettings(DEFAULTS), [])

  const value = useMemo(() => ({ settings, update, reset }), [settings, update, reset])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
