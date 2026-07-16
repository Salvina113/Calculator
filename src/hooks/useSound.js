import { useCallback } from 'react'

// Lightweight WebAudio click — no external assets.
let ctx = null
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  return ctx
}

export function useSound(enabled) {
  const play = useCallback(
    (kind = 'tap') => {
      if (!enabled) return
      const ac = audio()
      if (!ac) return
      if (ac.state === 'suspended') ac.resume()
      const now = ac.currentTime
      const o = ac.createOscillator()
      const g = ac.createGain()
      o.connect(g)
      g.connect(ac.destination)

      const freqs = { tap: 660, op: 440, eq: 880, err: 180 }
      const o2 = ac.createOscillator()
      o2.type = 'sine'
      o2.frequency.value = freqs[kind] || freqs.tap
      o.frequency.value = freqs[kind] || freqs.tap
      o.type = kind === 'err' ? 'square' : 'sine'

      g.gain.setValueAtTime(0.0001, now)
      g.gain.exponentialRampToValueAtTime(0.07, now + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12)

      o.start(now)
      o2.start(now)
      o.stop(now + 0.13)
      o2.stop(now + 0.13)
    },
    [enabled],
  )

  return play
}
