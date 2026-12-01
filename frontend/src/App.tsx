import ScoreRing from './ScoreRing'
import Timeline, { toClock } from './Timeline'
import SearchBox from './SearchBox.tsx'
import SpotCard from './SpotCard.tsx'
import { useEffect, useState } from 'react'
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

type Spot = {
  name: string;
  region: string;
  lat: number;
  lon: number }

type Tonight = {
  hours: Hour[]
  best: Hour | null
  tips: string[]
  dark_now: boolean
  dark_from: string | null
  best_spot: { spot: Spot | null; hour: Hour | null }
}

const SKY_ASLEEP = "The sky server is taking a little nap 😴 Please try again in a minute."

function App() {
  const [place, setPlace] = useState('Reykjanesbaer')
  const [tonight, setTonight] = useState<Tonight | null>(null)   //  empty at first
  const [error, setError] = useState<string | null>(null)        //  no problem at first

  useEffect(() => {
    setTonight(null)     //  forget the old town while we ask about the new one
    setError(null)       //  and forget any old problem

    fetch(`/api/tonight?place=${place}`)        //  ask the API
      .then((response) => {
        if (response.status === 404) {                            //  not in Iceland
          setError(`We couldn't find ${place} in Iceland. Try Vík or Akureyri? 🧭`)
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
      <h1>🌌 Northern Lights Tonight in Iceland</h1>
      <SearchBox onPick={setPlace} />
      <p>Tonight's aurora forecast for {place}</p>

      {error !== null
        ? <p>{error}</p>
        : tonight === null
          ? <p>Asking the sky… 🔭</p>
          : (
            <>
              {!tonight.dark_now && tonight.dark_from && (
                <p>☀️ It's still light outside. The sky gets dark at {tonight.dark_from}, so come back then! 🌙</p>
              )}

              <ScoreRing score={tonight.best?.score ?? 0} />
              <h3>🕐 Tonight, hour by hour</h3>
              <Timeline hours={tonight.hours} bestTime={tonight.best?.time} />
              <p>Best hour: {tonight.best?toClock(tonight.best.time) : '-'} (score {tonight.best?.score})</p>
              <ul>
                {tonight.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}

                {tonight.best_spot.spot && tonight.best_spot.hour && (
                  <SpotCard spot={tonight.best_spot.spot} hour={tonight.best_spot.hour} onPick={setPlace} />
                )}
              </ul>
            </>
          )}
    </main>
  )
}

export default App
