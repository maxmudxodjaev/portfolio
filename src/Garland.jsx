const W = 111.1, N = 9
const COLORS = ['#2747ff', '#ffffff', '#ffb938', '#5ad1ff', '#cfd6e6']
const path = 'M0,4 ' + Array.from({ length: N }, (_, k) => `Q${k * W + W / 2},38 ${(k + 1) * W},4`).join(' ')
const bulbs = []
for (let k = 0; k < N; k++) for (const t of [0.2, 0.5, 0.8]) {
  const y = (1 - t) ** 2 * 4 + 2 * (1 - t) * t * 38 + t * t * 4
  bulbs.push({ left: ((k + t) * W) / 10, top: y + 1 })
}
export default function Garland() {
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox="0 0 1000 40" preserveAspectRatio="none"><path d={path} fill="none" stroke="#2a2f3a" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>
      {bulbs.map((b, i) => (
        <i key={i} className="bulb" style={{ left: `${b.left}%`, top: b.top, '--c': COLORS[i % COLORS.length], animationDelay: `${(i * 0.37) % 2.4}s` }} />
      ))}
    </div>
  )
}
