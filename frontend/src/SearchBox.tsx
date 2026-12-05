import { Compass } from 'lucide-react'   // 🎨 line icon
import { useEffect, useState } from 'react'

type Place = { name: string; region: string | null; lat: number; lon: number }
type SearchBoxProps = { onPick: (name: string) => void }   //  a phone number to call App back

const MIN_SEARCH_LETTERS = 3   // same rule as main.py
const WAIT_MS = 300            //  wait 0.3 s after the last key before asking the API

function SearchBox({ onPick }: SearchBoxProps) {
  const [text, setText] = useState('')                         // ✍ what the person typed
  const [suggestions, setSuggestions] = useState<Place[]>([])  //  towns the API suggested
  const [searched, setSearched] = useState(false)              //  did the API answer yet?

  useEffect(() => {
    setSearched(false)
    if (text.length < MIN_SEARCH_LETTERS) {
      setSuggestions([])
      return
    }
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${text}`)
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
    <div style={{ position: 'relative', maxWidth: '400px', margin: '0 auto' }}>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Type a town, like Vík or Akureyri"
        style={{
          width: '100%',
          padding: '12px 16px',
          fontSize: '16px',
          borderRadius: '999px',             //  a soft pill shape
          border: '1px solid var(--border)',
          background: 'var(--card)',
          color: 'var(--text-h)',
        }}
      />

      {suggestions.length > 0 && (
        <ul
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 10,
            margin: '6px 0 0',
            padding: '6px 0',
            listStyle: 'none',
            maxHeight: '260px',
            overflowY: 'auto',
            background: 'var(--card)',            //  matches light AND dark mode
            border: '1px solid var(--border)',
            borderRadius: '16px',
            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.25)',
            textAlign: 'left',
          }}
        >
          {suggestions.map((place) => (
            <li
              key={`${place.name} ${place.lat}`}
              onClick={() => pick(place)}
              style={{ padding: '10px 16px', cursor: 'pointer' }}
            >
              <strong style={{ color: 'var(--text-h)' }}>{place.name}</strong>
              <span style={{ opacity: 0.6 }}> · {place.region}</span>
            </li>
          ))}
        </ul>
      )}

      {searched && suggestions.length === 0 && (
        <p style={{ opacity: 0.7, margin: '8px 0 0' }}><Compass size={16} style={{ verticalAlign: '-3px', marginRight: '4px' }} />No towns or spots in Iceland match "{text}". Try Vík or Akureyri?</p>
      )}
    </div>
  )
}

export default SearchBox
