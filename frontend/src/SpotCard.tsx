import { toClock } from './Timeline'
import { MountainSnow, Cloud, Telescope, MapPin } from 'lucide-react'   //  line icons

type Spot = { name: string; region: string; lat: number; lon: number }
type SpotHour = { time: string; score: number; cloud: number }
type SpotCardProps = { spot: Spot; hour: SpotHour; onPick: (name: string) => void }

function SpotCard({ spot, hour, onPick }: SpotCardProps) {
  const ICON = { size: 18, style: { verticalAlign: '-3px', marginRight: '4px' } }   //  icon size + a little gap before the text
  const mapLink = `https://www.google.com/maps?q=${spot.lat},${spot.lon}`   // 📍 pin on the map

  return (
    <div className="card">
      <h3 style={{ margin: '0 0 8px' }}><MountainSnow {...ICON} color="#3ddc97" /> A dark spot nearby</h3>
      <p style={{ margin: '0 0 4px' }}>
        <strong>{spot.name}</strong> <span style={{ opacity: 0.6 }}>· {spot.region}</span>
      </p>
      <p style={{ margin: '0 0 12px' }}>
        Best around {toClock(hour.time)} · score {hour.score} · <Cloud {...ICON} /> {hour.cloud}%
      </p>

      <button className="pill filled" onClick={() => onPick(spot.name)}><Telescope {...ICON} /> See its forecast</button>
      <a className="pill" href={mapLink} target="_blank" rel="noreferrer"><MapPin {...ICON} color="#3ddc97" /> Open in Maps</a>
    </div>
  )
}

export default SpotCard
