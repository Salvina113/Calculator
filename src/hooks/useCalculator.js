import { useCallback, useMemo, useState } from 'react'
import { evaluate, tryPreview } from '../utils/mathEngine'
import { useHistory } from '../context/HistoryContext'
import { useSound } from './useSound'
import { useSettings } from '../context/SettingsContext'

// Shared calculator engine for standard + scientific pages.
export function useCalculator({ tool = 'Standard', degree = false }) {
  const { settings } = useSettings()
  const sound = useSound(settings.sound)
  const { add } = useHistory()
  const [expr, setExpr] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const preview = useMemo(() => (result ? '' : tryPreview(expr, degree)), [expr, degree, result])

  const push = useCallback((token) => {
    setError('')
    setResult(null)
    setExpr((e) => e + token)
  }, [])

  const clear = useCallback(() => {
    setExpr('')
    setResult(null)
    setError('')
    sound('tap')
  }, [sound])

  const back = useCallback(() => {
    setError('')
    setResult(null)
    setExpr((e) => e.slice(0, -1))
  }, [])

  const equals = useCallback(() => {
    if (!expr.trim()) return
    const r = evaluate(expr, { degree })
    if (r.ok) {
      setResult(r.display)
      setError('')
      sound('eq')
      add({ tool, expression: expr, result: r.display, raw: r.value })
      if (settings.voiceOutput) speak(r.display)
    } else {
      setError(r.error)
      sound('err')
    }
  }, [expr, degree, tool, add, sound, settings.voiceOutput])

  const setExpression = useCallback((s) => {
    setExpr(s)
    setResult(null)
    setError('')
  }, [])

  return { expr, setExpr: setExpression, push, clear, back, equals, result, error, preview, sound }
}

function speak(text) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(String(text))
  window.speechSynthesis.speak(u)
}
