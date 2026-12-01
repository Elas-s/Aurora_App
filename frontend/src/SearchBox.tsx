import { useEffect, useState } from 'react'

type Place = { name: string; region: string | null; lat: number; lon: number }
type SearchBoxProps = { onPick: (name: string) => void }   //  a phone number to call App back

const MIN_SEARCH_LETTERS = 3   // same rule as main.py
const WAIT_MS = 300            //  wait 0.3 s after the last key before asking the API

function SearchBox({ onPick }: SearchBoxProps) {
  const [text, setText] = useState('')                         //  what the person typed
  const [suggestions, setSuggestions] = useState<Place[]>([])  //  towns the API suggested
  const [searched, setSearched] = useState(false)   //  did the API answer yet?

  useEffect(() => {
    setSearched(false)
    if (text.length < MIN_SEARCH_LETTERS) {
      setSuggestions([])
      return
    }
    const timer = setTimeout(() => {
      fetch(`http://localhost:8000/search?q=${text}`)
        .then((response) => response.json())
        .then((data) => {
            setSuggestions(data)
            setSearched(true)
        })
    }, WAIT_MS)
    return () => clearTimeout(timer)
  }, [text])

  function pick(place: Place) {
    onPick(place.name)      //  tell App: "show the forecast for this town!"
    setText('')             //  empty the box
    setSuggestions([])      //  close the list
  }

  return (
    <div style={{ position: 'relative', maxWidth: '360px', margin: '0 auto' }}>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Type a town, like Vík or Akureyri"
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '10px 14px',
          fontSize: '16px',
          borderRadius: '10px',
          border: '1px solid #8a94a8',
        }}
      />

      {suggestions.length > 0 && (
        <ul
          style={{
            position: 'absolute',      //  float on top of the page, under the box
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 10,                // ⬆ stay on top of the ring and bars
            margin: '4px 0 0',
            padding: 0,
            listStyle: 'none',
            maxHeight: '240px',        //  taller than this? scroll inside
            overflowY: 'auto',
            background: 'white',
            border: '1px solid #8a94a8',
            borderRadius: '10px',
            textAlign: 'left',
          }}
        >
          {suggestions.map((place) => (
            <li
              key={`${place.name} ${place.lat}`}
              onClick={() => pick(place)}   // 👆 tap a town → pick it
              style={{ padding: '10px 14px', cursor: 'pointer' }}
            >
              <strong>{place.name}</strong>
              <span style={{ opacity: 0.6 }}> · {place.region}</span>
            </li>
          ))}
        </ul>
      )}
    {searched && suggestions.length === 0 && (
       <p style={{ opacity: 0.7 }}>No towns or spots in Iceland match "{text}" 🧭 Try Vík or Akureyri?</p>
    )}
    </div>
  )
}

export default SearchBox
