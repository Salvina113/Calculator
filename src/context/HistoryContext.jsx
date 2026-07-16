import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const HistoryContext = createContext(null)
const KEY = 'nc_history'
const MAX = 200

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function HistoryProvider({ children }) {
  const [items, setItems] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)))
  }, [items])

  const add = useCallback((entry) => {
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      at: Date.now(),
      pinned: false,
      favorite: false,
      ...entry,
    }
    setItems((prev) => [item, ...prev].slice(0, MAX))
    return item
  }, [])

  const remove = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const togglePin = useCallback((id) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, pinned: !i.pinned } : i)))
  }, [])

  const toggleFavorite = useCallback((id) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, favorite: !i.favorite } : i)))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({ items, add, remove, togglePin, toggleFavorite, clear }),
    [items, add, remove, togglePin, toggleFavorite, clear],
  )

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
}

export function useHistory() {
  const ctx = useContext(HistoryContext)
  if (!ctx) throw new Error('useHistory must be used within HistoryProvider')
  return ctx
}
