import { useCallback, useEffect, useRef, useState } from 'react'

// Thin wrapper around the Web Speech API for voice input + output.
export function useVoice({ inputEnabled = true, outputEnabled = false } = {}) {
  const [listening, setListening] = useState(false)
  const [supported, setSupported] = useState(false)
  const recRef = useRef(null)

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SR) {
      setSupported(true)
      const rec = new SR()
      rec.lang = 'en-US'
      rec.continuous = false
      rec.interimResults = true
      rec.maxAlternatives = 1
      recRef.current = rec
    }
    return () => {
      try { recRef.current?.abort() } catch { /* noop */ }
    }
  }, [])

  const start = useCallback(
    (onResult, onEnd) => {
      const rec = recRef.current
      if (!rec || !inputEnabled) return
      let finalText = ''
      rec.onresult = (e) => {
        let interim = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript
          if (e.results[i].isFinal) finalText += t
          else interim += t
        }
        onResult?.({ text: finalText || interim, final: !!finalText })
      }
      rec.onerror = () => setListening(false)
      rec.onend = () => {
        setListening(false)
        onEnd?.(finalText)
      }
      try {
        rec.start()
        setListening(true)
      } catch { /* already started */ }
    },
    [inputEnabled],
  )

  const stop = useCallback(() => {
    try { recRef.current?.stop() } catch { /* noop */ }
    setListening(false)
  }, [])

  const speak = useCallback(
    (text) => {
      if (!outputEnabled || !('speechSynthesis' in window) || !text) return
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(String(text))
      u.rate = 1
      u.pitch = 1
      window.speechSynthesis.speak(u)
    },
    [outputEnabled],
  )

  return { listening, supported, start, stop, speak }
}
