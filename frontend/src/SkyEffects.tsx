import { useState } from 'react'

// 🎬 Which moving picture to show on top of the sky
export type Effect = 'rain' | 'snow' | 'aurora' | 'shooting-stars' | 'none'
type SkyEffectsProps = { effect: Effect }

const DROPS = 35        // 🌧️ how many raindrops (fewer = gentler)
const FLAKES = 50       // ❄️ how many snowflakes
const SHOOTING = 3      // 🌠 how many shooting stars (they take turns)

// 🎲 a random number between min and max
function random(min: number, max: number) {
  return min + Math.random() * (max - min)
}

// 🧱 Make a list of little pieces, each with its own random place, speed and delay
function makePieces(count: number, minSeconds: number, maxSeconds: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${random(0, 100)}%`,                  // where across the screen
    duration: `${random(minSeconds, maxSeconds)}s`, // how long one fall takes
    delay: `-${random(0, maxSeconds)}s`,          // negative = already falling when the page opens
    size: random(0.6, 1.4),                       // a bit bigger or smaller
  }))
}

function SkyEffects({ effect }: SkyEffectsProps) {
  // useState(() => ...) runs the dice only ONCE, so the drops don't jump around on every redraw
  const [drops] = useState(() => makePieces(DROPS, 1.4, 2.2))
  const [flakes] = useState(() => makePieces(FLAKES, 7, 14))
  const [shooting] = useState(() => makePieces(SHOOTING, 9, 15))

  if (effect === 'none') return null

  return (
    <div className="sky-effects" aria-hidden="true">
      {effect === 'rain' && drops.map((d) => (
        <span key={d.id} className="raindrop"
          style={{ left: d.left, animationDuration: d.duration, animationDelay: d.delay, opacity: d.size * 0.6 }} />
      ))}

      {effect === 'snow' && flakes.map((f) => (
        <span key={f.id} className="snowflake"
          style={{ left: f.left, animationDuration: f.duration, animationDelay: f.delay, transform: `scale(${f.size})` }} />
      ))}

      {effect === 'aurora' && (
        <>
          <span className="aurora-glow" />
          <span className="aurora-curtain one" />
          <span className="aurora-curtain two" />
          <span className="aurora-curtain three" />
        </>
      )}

      {effect === 'shooting-stars' && shooting.map((s) => (
        <span key={s.id} className="shooting-star"
          style={{ left: s.left, animationDuration: s.duration, animationDelay: s.delay }} />
      ))}
    </div>
  )
}

export default SkyEffects
