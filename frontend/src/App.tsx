import { useState } from 'react'
import './App.css'

function App() {
  const [place, setPlace] = useState('Reykjanesbaer')

  return(
      <main>
        <h1>🌌 Northern Lights Tonight in Iceland</h1>
        <p>Tonight's aurora forecast for {place}</p>
      </main>
  )
}
export default App