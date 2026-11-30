type Hour = { time: string; score: number }
type TimelineProps = { hours: Hour[] }

const GOOD_SCORE = 20       // same as in sources.py 🐍
const BAR_MAX_HEIGHT = 150  // a perfect 100 score = 150px tall
const LABEL_SPACE = 22      // 🅿️ room under each bar for its label

function toClock(time: string) {
  const hour = Number(time.slice(0, 2))             // "21:00" → 21
  const suffix = hour < 12 ? 'am' : 'pm'            // before noon → am
  const twelve = hour % 12 === 0 ? 12 : hour % 12   // 21 → 9,  0 → 12
  return `${twelve} ${suffix}`                      // "9 pm"
}

function barColor(score: number) {
  if (score >= GOOD_SCORE) return '#3ddc97'   // 💚 fair or better
  if (score > 0) return '#ffd27a'             // 💛 low
  return '#2a3550'                            // 🩶 clouds or no chance
}

function Timeline({ hours }: TimelineProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: `${BAR_MAX_HEIGHT + LABEL_SPACE}px`, maxWidth: '520px', margin: '0 auto' }}>
      {hours.map((hour) => (
        <div key={hour.time} style={{ flex: 1, position: 'relative', paddingBottom: `${LABEL_SPACE}px` }}>
          <div
            title={`${hour.time} · score ${hour.score}`}
            style={{
              height: `${Math.max((hour.score / 100) * BAR_MAX_HEIGHT, 4)}px`,
              background: barColor(hour.score),
              borderRadius: '6px 6px 2px 2px',
            }}
          />
          {Number(hour.time.slice(0, 2)) % 3 === 0 && (
            <small style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
              {toClock(hour.time)}
            </small>
          )}
        </div>
      ))}
    </div>
  )
}

export default Timeline