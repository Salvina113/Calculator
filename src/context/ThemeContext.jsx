import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ACCENTS = {
  emerald: { name: 'Emerald', accent: '16 185 129', soft: '52 211 153' },
  cyan: { name: 'Cyan', accent: '6 182 212', soft: '34 211 238' },
  blue: { name: 'Azure', accent: '37 99 235', soft: '59 130 246' },
  violet: { name: 'Violet', accent: '139 92 246', soft: '167 139 250' },
  rose: { name: 'Rose', accent: '244 63 94', soft: '251 113 133' },
  amber: { name: 'Amber', accent: '245 158 11', soft: '251 191 36' },
  lime: { name: 'Lime', accent: '132 204 22', soft: '163 230 53' },
}

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('nc_dark')
    if (saved !== null) return saved === '1'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true
  })
  const [accentKey, setAccentKey] = useState(() => localStorage.getItem('nc_accent') || 'emerald')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('nc_dark', dark ? '1' : '0')
  }, [dark])

  useEffect(() => {
    const a = ACCENTS[accentKey] || ACCENTS.emerald
    const root = document.documentElement.style
    root.setProperty('--accent', a.accent)
    root.setProperty('--accent-soft', a.soft)
    localStorage.setItem('nc_accent', accentKey)
  }, [accentKey])

  const value = useMemo(
    () => ({
      dark,
      toggleDark: () => setDark((d) => !d),
      setDark,
      accentKey,
      setAccentKey,
      accent: ACCENTS[accentKey] || ACCENTS.emerald,
      accents: ACCENTS,
    }),
    [dark, accentKey],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
