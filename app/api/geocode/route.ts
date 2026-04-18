import { NextResponse } from 'next/server'
import { coordSchema, querySchema } from '@/lib/validation'

const API_KEY = process.env.OPENWEATHERMAP_API_KEY

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lon = searchParams.get('lon')
  const query = searchParams.get('q')

  if (!API_KEY) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
  }

  try {
    if (query) {
      const validated = querySchema.safeParse({ q: query })
      if (!validated.success) return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
      
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=1&appid=${API_KEY}`
      )
      // ... (rest of the logic unchanged)
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Geocode API Error:', errorData)
        return NextResponse.json({ error: 'Failed to search location' }, { status: 500 })
      }

      const data = await response.json()
      if (data.length === 0) {
        return NextResponse.json({ error: 'Location not found' }, { status: 404 })
      }

      return NextResponse.json({
        lat: data[0].lat,
        lon: data[0].lon,
        lng: data[0].lon, // For frontend compatibility
        name: data[0].name,
        country: data[0].country,
        state: data[0].state
      })
    }

    // 2. Reverse Geocoding (Coordinates to Address)
    if (lat && lon) {
      const validated = coordSchema.safeParse({ lat, lon })
      if (!validated.success) return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })

      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`
      )
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Geocode API Error:', errorData)
        return NextResponse.json({ error: 'Failed to geocode coordinates' }, { status: 500 })
      }

      const data = await response.json()
      if (data.length === 0) {
        return NextResponse.json({ name: 'Unknown Location', country: '' })
      }

      return NextResponse.json({
        lat: Number(lat),
        lon: Number(lon),
        lng: Number(lon),
        name: data[0].name,
        state: data[0].state,
        country: data[0].country,
        fullName: data[0].state 
          ? `${data[0].name}, ${data[0].state}, ${data[0].country}`
          : `${data[0].name}, ${data[0].country}`,
      })
    }

    return NextResponse.json({ error: 'Coordinates or query required' }, { status: 400 })

  } catch (error) {
    console.error('Geocode API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
