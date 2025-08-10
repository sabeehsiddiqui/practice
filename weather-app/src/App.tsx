import { useState } from 'react'
import './App.css'

type GeoResult = {
  name: string
  country: string
  latitude: number
  longitude: number
};

type CurrentWeather = {
  temperature: number
  windspeed: number
  winddirection: number
  time: string
};

type WeatherData = {
  locationLabel: string
  current: CurrentWeather
};

async function geocodeCity(cityName: string): Promise<GeoResult | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    cityName,
  )}&count=1&language=en&format=json`;

  const response = await fetch(url);
  if (!response.ok) return null;
  const data = (await response.json()) as { results?: any[] };
  if (!data.results || data.results.length === 0) return null;
  const first = data.results[0];
  return {
    name: first.name,
    country: first.country,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

async function fetchCurrentWeather(lat: number, lon: number): Promise<CurrentWeather | null> {
  // Using current_weather=true for a simple, no-key current conditions payload
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  const response = await fetch(url);
  if (!response.ok) return null;
  const data = await response.json();
  if (!data.current_weather) return null;
  const cw = data.current_weather;
  return {
    temperature: cw.temperature,
    windspeed: cw.windspeed,
    winddirection: cw.winddirection,
    time: cw.time,
  };
}

function App() {
  const [city, setCity] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [weather, setWeather] = useState<WeatherData | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    setLoading(true)
    e.preventDefault()
    setError(null)
    setWeather(null)
    const trimmed = city.trim()
    if (!trimmed) {
      setError('Please enter a city name')
      return
    }
   
    try {
      const geo = await geocodeCity(trimmed)
      if (!geo) {
        setError('City not found')
        return
      }
      const current = await fetchCurrentWeather(geo.latitude, geo.longitude)
      if (!current) {
        setError('Could not fetch weather')
        return
      }
      setWeather({
        locationLabel: `${geo.name}, ${geo.country}`,
        current,
      })
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f0f4ff 0%, #e6f7ff 100%)',
      padding: '24px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: 520,
        background: 'white',
        borderRadius: 16,
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        padding: 24
      }}>
        <h1 style={{ margin: 0, marginBottom: 16 }}>City Weather</h1>
        <p style={{ marginTop: 0, color: '#555', marginBottom: 16 }}>
          Enter a city to see the current temperature and wind.
        </p>
        <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8 }}>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g., London"
            aria-label="City name"
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid #d0d7de',
              fontSize: 16
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              background: '#1677ff',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: 16,
              cursor: 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Loading…' : 'Get Weather'}
          </button>
        </form>

        {error && (
          <div style={{
            marginTop: 16,
            padding: '10px 12px',
            borderRadius: 8,
            border: '1px solid #ffd1d1',
            background: '#fff5f5',
            color: '#b42318'
          }}>
            {error}
          </div>
        )}

        {weather && (
          <div style={{
            marginTop: 16,
            padding: 16,
            borderRadius: 12,
            background: '#f9fafb',
            border: '1px solid #eef2f7'
          }}>
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
              {weather.locationLabel}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <div style={{ color: '#6b7280', fontSize: 12 }}>Temperature</div>
                <div style={{ fontSize: 24, fontWeight: 600 }}>{weather.current.temperature} °C</div>
              </div>
              <div>
                <div style={{ color: '#6b7280', fontSize: 12 }}>Wind</div>
                <div style={{ fontSize: 24, fontWeight: 600 }}>{weather.current.windspeed} km/h</div>
              </div>
              <div>
                <div style={{ color: '#6b7280', fontSize: 12 }}>Direction</div>
                <div style={{ fontSize: 16 }}>{weather.current.winddirection}°</div>
              </div>
              <div>
                <div style={{ color: '#6b7280', fontSize: 12 }}>Updated</div>
                <div style={{ fontSize: 16 }}>{new Date(weather.current.time).toLocaleString()}</div>
              </div>
            </div>
          </div>
        )}
        { loading && <h1>.............</h1>}

        <div style={{ marginTop: 12, color: '#777', fontSize: 12 }}>
          Data from Open‑Meteo. No API key required.
        </div>
      </div>
    </div>
  )
}

export default App
