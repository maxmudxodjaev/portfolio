import { useEffect, useRef } from 'react'

export default function Snow() {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w, h, flakes = [], raf, t = 0
    const mouse = { x: -999, y: -999 }
    const make = init => {
      const z = Math.random()
      return { x: Math.random() * w, y: init ? Math.random() * h : -12, z, r: 1 + z * 3, vy: 0.45 + z * 1.3, ph: Math.random() * 6.28, sw: 0.3 + Math.random() * 0.8 }
    }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = innerWidth; h = innerHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.min(170, Math.round(w / 8)) / (reduce ? 3 : 1)
      flakes = Array.from({ length: n }, () => make(true))
    }
    const draw = () => {
      t += 0.01
      ctx.clearRect(0, 0, w, h)
      const wind = Math.sin(t * 0.6) * 0.5
      for (const f of flakes) {
        if (!reduce) {
          f.y += f.vy
          f.x += Math.sin(t * f.sw * 3 + f.ph) * 0.5 * f.z + wind * f.z
        }
        const dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < 14000) { const d = Math.sqrt(d2) || 1; f.x += (dx / d) * 2.4 * f.z; f.y += (dy / d) * 1.2 }
        if (f.y > h + 12) Object.assign(f, make(false))
        if (f.x < -20) f.x = w + 20
        if (f.x > w + 20) f.x = -20
        ctx.shadowColor = 'rgba(55,85,220,.5)'
        ctx.shadowBlur = 3 + f.z * 5
        if (f.z > 0.88) {
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(t * f.sw + f.ph)
          ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.4; ctx.beginPath()
          for (let k = 0; k < 3; k++) {
            const a = (k * Math.PI) / 3, l = f.r * 2.3
            ctx.moveTo(Math.cos(a) * l, Math.sin(a) * l); ctx.lineTo(-Math.cos(a) * l, -Math.sin(a) * l)
          }
          ctx.stroke(); ctx.restore()
        } else {
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283)
          ctx.fillStyle = `rgba(255,255,255,${0.6 + f.z * 0.35})`; ctx.fill()
        }
      }
      raf = requestAnimationFrame(draw)
    }
    const move = e => { mouse.x = e.clientX; mouse.y = e.clientY }
    const leave = () => { mouse.x = mouse.y = -999 }
    resize(); draw()
    addEventListener('resize', resize); addEventListener('pointermove', move); addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); removeEventListener('pointerleave', leave) }
  }, [])
  return <canvas ref={ref} className="snow" aria-hidden="true" />
}
