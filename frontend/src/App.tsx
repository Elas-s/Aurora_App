import ScoreRing from './ScoreRing'
import Timeline, { toClock } from './Timeline'
import SearchBox from './SearchBox.tsx'
import SpotCard from './SpotCard'
import { useEffect, useState } from 'react'
import { Sparkles, Clock, Telescope, Sun, CloudOff, Camera, Heart, ShieldAlert, Car, Snowflake, CloudRain, Moon, Coffee, Lightbulb } from 'lucide-react'   // 🎨 line icons
import type { LucideIcon } from 'lucide-react'   // the "type" of an icon, for TypeScript
import './App.css'

//  TypeScript: describe the shape of the JSON we expect (like a Pydantic model!)
type Hour = {
  time: string
  score: number
  cloud: number
  kp: number
  gusts: number
  snow: number
  rain: number
}

type Spot = { name: string; region: string; lat: number; lon: number }

type Tonight = {
  hours: Hour[]
  best: Hour | null
  tips: string[]
  dark_now: boolean
  dark_from: string | null
  best_spot: { spot: Spot | null; hour: Hour | null }
}

const SKY_ASLEEP = "The sky server is taking a little nap. Please try again in a minute."

// 🎨 The API's tips end with an emoji. We swap each emoji for a matching line icon.
const TIP_ICONS: [string, LucideIcon][] = [
  ['🌌', Sparkles], ['📸', Camera], ['💚', Heart], ['🙏', ShieldAlert], ['🚗', Car],
  ['❄', Snowflake], ['🌧', CloudRain], ['🌙', Moon], ['☕', Coffee], ['🔭', Telescope],
]
const ANY_EMOJI = /\p{Extended_Pictographic}\uFE0F?/gu   // a pattern that matches every emoji

function Tip({ tip }: { tip: string }) {
  const match = TIP_ICONS.find(([emoji]) => tip.includes(emoji))   // the first emoji we know, or undefined
  const Icon = match ? match[1] : Lightbulb                          // no match → a light bulb 💡
  const text = tip.replace(ANY_EMOJI, '').trim()                     // the sentence without emojis
  return (
    <li style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
      <Icon size={18} color="#3ddc97" style={{ flexShrink: 0, marginTop: '4px' }} />
      <span>{text}</span>
    </li>
  )
}

const ICON = { size: 22, style: { verticalAlign: '-3px', marginRight: '6px' } }   // icon size for headings

function App() {
  const [place, setPlace] = useState('Reykjanesbaer')
  const [tonight, setTonight] = useState<Tonight | null>(null)   //  empty at first
  const [error, setError] = useState<string | null>(null)        //  no problem at first

  useEffect(() => {
    setTonight(null)     //  forget the old town while we ask about the new one
    setError(null)       //  and forget any old problem

    fetch(`/api/tonight?place=${place}`)                         //  ask the API (through Vite)
      .then((response) => {
        if (response.status === 404) {                            //  not in Iceland
          setError(`We couldn't find ${place} in Iceland. Try Vík or Akureyri?`)
          return null
        }
        if (!response.ok) {                                       //  the API broke inside
          setError(SKY_ASLEEP)
          return null
        }
        return response.json()                                    //  all good: open the JSON
      })
      .then((data) => {
        if (data !== null) setTonight(data)                       //  remember it → redraw
      })
      .catch(() => setError(SKY_ASLEEP))                          //  no answer at all
  }, [place])

  return (
    <main>
      <h1><Sparkles size={28} color="#3ddc97" style={{ verticalAlign: '-2px', marginRight: '8px' }} />Northern Lights Tonight in Iceland</h1>
      <SearchBox onPick={setPlace} />
      <p style={{ margin: '14px 0 24px' }}>Tonight's aurora forecast for <strong>{place}</strong></p>

      {error !== null
        ? <p><CloudOff {...ICON} />{error}</p>
        : tonight === null
          ? <p><Telescope {...ICON} />Asking the sky…</p>
          : (
            <>
              {!tonight.dark_now && tonight.dark_from && (
                <p className="card"><Sun {...ICON} color="#ffd166" />It's still light outside. The sky gets dark at {tonight.dark_from}, so come back then!</p>
              )}

              <ScoreRing score={tonight.best?.score ?? 0} />
              <h3><Clock {...ICON} color="#3ddc97" />Tonight, hour by hour</h3>
              <Timeline hours={tonight.hours} bestTime={tonight.best?.time} />
              <p>Best hour: {tonight.best ? toClock(tonight.best.time) : '—'} (score {tonight.best?.score})</p>

              {/*  tips: left-aligned, so long sentences are easy to read */}
              <ul style={{ textAlign: 'left', listStyle: 'none', padding: 0, margin: '20px 0' }}>
                {tonight.tips.map((tip) => (
                  <Tip key={tip} tip={tip} />
                ))}
              </ul>

              {tonight.best_spot.spot && tonight.best_spot.hour && (
                <SpotCard spot={tonight.best_spot.spot} hour={tonight.best_spot.hour} onPick={setPlace} />
              )}
            </>
          )}
    </main>
  )
}

export default App
