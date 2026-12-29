import { useEffect, useRef } from 'react'
export default function Cursor() {
  const dot = useRef(), ring = useRef()
  useEffect(() => {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const root = document.documentElement
    root.classList.add('has-cursor')
    let x = -50, y = -50, rx = -50, ry = -50, raf
    const move = e => {
      x = e.clientX; y = e.clientY
      dot.current.style.transform = `translate(${x}px,${y}px)`
      ring.current.classList.toggle('hot', !!e.target.closest?.('a,button,[data-hot]'))
    }
    const loop = () => { rx += (x - rx) * 0.16; ry += (y - ry) * 0.16; ring.current.style.transform = `translate(${rx}px,${ry}px)`; raf = requestAnimationFrame(loop) }
    addEventListener('pointermove', move); loop()
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); root.classList.remove('has-cursor') }
  }, [])
  return <><div ref={ring} className="c-ring" /><div ref={dot} className="c-dot" /></>
}
