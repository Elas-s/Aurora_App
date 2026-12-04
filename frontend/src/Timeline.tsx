import { useState } from 'react'
import { Moon, CloudMoon, Cloud, Wind, Snowflake, CloudRain, Star } from 'lucide-react'   // 🎨 line icons

type Hour = {
  time: string
  score: number
  cloud: number
  gusts: number
  snow: number
  rain: number
}
type TimelineProps = { hours: Hour[]; bestTime?: string }

const GOOD_SCORE = 20       // same as in sources.py
const BAR_MAX_HEIGHT = 110  // a perfect 100 score = 110px tall (shorter, fits phones)
const LABEL_SPACE = 22      // ️ room under each bar for its label
const EDGE_SPACE = 14       // ↔️ room at both ends so the first and last labels aren't cut
const CELL = { padding: '4px 8px' }   //  breathing room in each table cell
const ICON = { size: 16, style: { verticalAlign: '-3px' } }   // 🎨 small icons that sit nicely on the text line
const STAR = <Star {...ICON} color="#ffd166" fill="#ffd166" />   // ⭐ a gold, filled star for the best hour

export function toClock(time: string) {
  const hour = Number(time.slice(0, 2))             // "21:00" → 21
  const suffix = hour < 12 ? 'am' : 'pm'            // before noon → am
  const twelve = hour % 12 === 0 ? 12 : hour % 12   // 21 → 9,  0 → 12
  return `${twelve} ${suffix}`                      // "9 pm"
}

function barColor(score: number) {
  if (score >= GOOD_SCORE) return '#3ddc97'   //  fair or better
  if (score > 0) return '#ffd27a'             //  low
  return '#2a3550'                            //  clouds or no chance
}

function skyIcon(cloud: number) {
  if (cloud < 30) return <Moon {...ICON} color="#3ddc97" />   // mostly clear (green = good!)
  if (cloud < 70) return <CloudMoon {...ICON} />              // some clouds
  return <Cloud {...ICON} style={{ ...ICON.style, opacity: 0.6 }} />   // cloudy (faded = bad)
}

function weatherIcon(hour: Hour) {
  if (hour.snow > 0) return <><Snowflake {...ICON} color="#9fd8ff" /> Snow</>   // snow (icon + word, so everyone gets it)
  if (hour.rain > 0) return <><CloudRain {...ICON} color="#9fd8ff" /> Rain</>   // rain
  return null                                                         // dry → nothing
}

function Timeline({ hours, bestTime }: TimelineProps) {
  const [open, setOpen] = useState(false)     // 💡 the switch, starts closed

  return (
    <div onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>
      {/* 📊 the bars */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: `${BAR_MAX_HEIGHT + LABEL_SPACE}px`, padding: `0 ${EDGE_SPACE}px` }}>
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


      <p style={{ textAlign: 'center', opacity: 0.7, margin: '10px 0' }}>
        {open ? 'Hide details ▴' : 'Tap for hourly details ▾'}
      </p>

      {/*  the details table, only when open. overflowX: scroll sideways on tiny phones instead of breaking the page */}
      {open && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ margin: '0 auto', borderCollapse: 'collapse', fontSize: '15px' }}>
            <thead>
              <tr>
                <th style={CELL}></th>
                <th style={CELL}>Time</th>
                <th style={CELL}>Score</th>
                <th style={CELL}>Sky</th>
                <th style={CELL}>Wind</th>
                <th style={CELL}>Rain/snow</th>
                <th style={CELL}></th>
              </tr>
            </thead>
            <tbody>
              {hours.map((hour) => (
                <tr key={hour.time} style={{ fontWeight: hour.time === bestTime ? 'bold' : 'normal' }}>
                  <td style={CELL}>{hour.time === bestTime && STAR}</td>
                  <td style={CELL}>{toClock(hour.time)}</td>
                  <td style={CELL}>{hour.score}</td>
                  <td style={CELL}>{skyIcon(hour.cloud)} {hour.cloud}%</td>
                  <td style={CELL}><Wind {...ICON} /> {Math.round(hour.gusts)} m/s</td>
                  <td style={CELL}>{weatherIcon(hour)}</td>
                  <td style={CELL}>{hour.time === bestTime && STAR}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Timeline
