type ScoreRingProps = { score: number }

const RADIUS = 50
const CIRCUMFERENCE = 2 * Math.PI * RADIUS   //  the full length of the ring's line

function ScoreRing({ score }: ScoreRingProps) {
  const filled = (score / 100) * CIRCUMFERENCE   //  how much of the line to paint green

  return (
    <div>
      <p style={{ margin: '0 0 6px', fontWeight: 600 }}>Tonight's best chance</p>
      <svg width="140" height="140" style={{ color: 'var(--text-h)' }}>
        {/*  the grey track: always a full ring */}
        <circle cx="70" cy="70" r={RADIUS} fill="none" stroke="#8a94a8" strokeOpacity="0.3" strokeWidth="12" />

        {/*  the green part: only when there is a score, otherwise the round cap draws a dot */}
        {score > 0 && (
          <circle
            cx="70" cy="70" r={RADIUS} fill="none" stroke="#3ddc97" strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${CIRCUMFERENCE}`}
            transform="rotate(-90 70 70)"
          />
        )}

        {/*  the number: currentColor = the page's text colour, so it shows in dark mode too */}
        <text x="70" y="74" textAnchor="middle" fontSize="32" fontWeight="700" fill="currentColor">{score}</text>
        <text x="70" y="94" textAnchor="middle" fontSize="13" fill="currentColor" opacity="0.6">/ 100</text>
      </svg>
    </div>
  )
}

export default ScoreRing
