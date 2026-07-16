import { useEffect } from 'react'

// Bind a map of key -> handler. Keys are lowercased; multi-char like "Enter", "Backspace" allowed.
export function useKeyboard(handlers, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const onKey = (e) => {
      // ignore when typing in inputs/textareas (except Enter/Escape where relevant)
      const tag = (e.target.tagName || '').toLowerCase()
      if ((tag === 'input' || tag === 'textarea') && e.key !== 'Enter' && e.key !== 'Escape') return
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      const fn = handlers[key]
      if (fn) {
        e.preventDefault()
        fn(e)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handlers, enabled])
}
