type ScoreRingProps = { score: number }

const RADIUS = 50
const CIRCUMFERENCE = 2 * Math.PI * RADIUS   // 📏 the full length of the ring's line

function ScoreRing({ score }: ScoreRingProps) {
  const filled = (score / 100) * CIRCUMFERENCE   // 🎨 how much of the line to paint green

  return (
    <svg width="140" height="140">
      {/* 🩶 the grey track: always a full ring */}
      <circle cx="70" cy="70" r={RADIUS} fill="none" stroke="#2a3550" strokeWidth="12" />

      {/* 💚 the green part: only as long as the score */}
      <circle
        cx="70" cy="70" r={RADIUS} fill="none" stroke="#3ddc97" strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={`${filled} ${CIRCUMFERENCE}`}
        transform="rotate(-90 70 70)"
      />

      <text x="70" y="80" textAnchor="middle" fontSize="30">{score}</text>
    </svg>
  )
}

export default ScoreRing
