import { useEffect, useRef } from 'react'
import { useSettings } from '../context/SettingsContext'
import { useTheme } from '../context/ThemeContext'

// Animated particle field rendered on a canvas behind the app.
export default function ParticleBackground() {
  const { settings } = useSettings()
  const { accent } = useTheme()
  const canvasRef = useRef(null)
  const rafRef = useRef(0)

  useEffect(() => {
    if (!settings.particles) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let w, h, particles

    const resize = () => {
      w = canvas.width = window.innerWidth * devicePixelRatio
      h = canvas.height = window.innerHeight * devicePixelRatio
      canvas.style.width = window.innerWidth + 'px'
      canvas.style.height = window.innerHeight + 'px'
    }

    const accentRgb = accent.accent.split(' ').map(Number)
    const init = () => {
      const count = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 22000))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3 * devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.3 * devicePixelRatio,
        r: (Math.random() * 1.6 + 0.4) * devicePixelRatio,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.55)`
        ctx.fill()
        // links
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dx = p.x - q.x
          const dy = p.y - q.y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 120 * devicePixelRatio) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, ${0.16 * (1 - d / (120 * devicePixelRatio))})`
            ctx.lineWidth = devicePixelRatio * 0.5
            ctx.stroke()
          }
        }
      }
      rafRef.current = requestAnimationFrame(draw)
    }

    resize()
    init()
    draw()
    window.addEventListener('resize', () => { resize(); init() })
    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', () => {})
    }
  }, [settings.particles, accent])

  if (!settings.particles) return null
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 -z-[1]"
      aria-hidden="true"
    />
  )
}
