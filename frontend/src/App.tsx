import ScoreRing from './ScoreRing'
import { useEffect, useState } from 'react'
import './App.css'

// 🧾 TypeScript: describe the shape of the JSON we expect (like a Pydantic model!)
type Hour = { time: string; score: number; cloud: number; kp: number }
type Tonight = { best: Hour | null; tips: string[] }

function App() {
  const [place, setPlace] = useState('Reykjanesbaer')
  const [tonight, setTonight] = useState<Tonight | null>(null)   // 📭 empty at first


  useEffect(() => {
    fetch(`http://localhost:8000/tonight?place=${place}`)   //  ask the API
      .then((response) => response.json())                  //  open the JSON
      .then((data) => setTonight(data))                     //  remember it → redraw
  }, [place])

    return (
    <main>
      <h1>🌌 Northern Lights Tonight in Iceland</h1>
      <p>Tonight's aurora forecast for {place}</p>

      {tonight === null
        ? <p>Asking the sky… 🔭</p>
        : (
          <>
            <ScoreRing score={tonight.best?.score ?? 0}/>
            <p>Best hour: {tonight.best?.time} (score {tonight.best?.score})</p>
            <ul>
              {tonight.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </>
        )}
    </main>
  )
}

export default App