import { NextResponse } from 'next/server'

const API_KEY = process.env.OPENWEATHERMAP_API_KEY

// Convert OpenWeatherMap AQI (1-5) to US EPA AQI scale (0-500)
function convertToUSAQI(owmAqi: number, pm25: number, pm10: number): number {
  // Use PM2.5 as primary indicator for more accurate AQI
  // EPA breakpoints for PM2.5 (24-hour)
  const pm25Breakpoints = [
    { low: 0, high: 12.0, aqiLow: 0, aqiHigh: 50 },
    { low: 12.1, high: 35.4, aqiLow: 51, aqiHigh: 100 },
    { low: 35.5, high: 55.4, aqiLow: 101, aqiHigh: 150 },
    { low: 55.5, high: 150.4, aqiLow: 151, aqiHigh: 200 },
    { low: 150.5, high: 250.4, aqiLow: 201, aqiHigh: 300 },
    { low: 250.5, high: 500.4, aqiLow: 301, aqiHigh: 500 },
  ]

  for (const bp of pm25Breakpoints) {
    if (pm25 >= bp.low && pm25 <= bp.high) {
      return Math.round(
        ((bp.aqiHigh - bp.aqiLow) / (bp.high - bp.low)) * (pm25 - bp.low) + bp.aqiLow
      )
    }
  }

  // Fallback based on OWM's 1-5 scale
  const fallbackMap: Record<number, number> = {
    1: 25,
    2: 75,
    3: 125,
    4: 175,
    5: 300,
  }
  return fallbackMap[owmAqi] || 50
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lon = searchParams.get('lon')
  const city = searchParams.get('city')

  if (!API_KEY) {
    return NextResponse.json(
      { error: 'OpenWeatherMap API key not configured' },
      { status: 500 }
    )
  }

  try {
    let coords = { lat, lon }
    let locationName = city || 'Current Location'

    // If city is provided, geocode it first
    if (city && (!lat || !lon)) {
      const geoResponse = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
      )
      const geoData = await geoResponse.json()
      
      if (geoData.length === 0) {
        return NextResponse.json(
          { error: 'Location not found' },
          { status: 404 }
        )
      }
      
      coords = { lat: geoData[0].lat.toString(), lon: geoData[0].lon.toString() }
      locationName = `${geoData[0].name}, ${geoData[0].country}`
    }

    if (!coords.lat || !coords.lon) {
      return NextResponse.json(
        { error: 'Coordinates or city name required' },
        { status: 400 }
      )
    }

    // Fetch air pollution data
    const airResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${coords.lat}&lon=${coords.lon}&appid=${API_KEY}`
    )
    
    if (!airResponse.ok) {
      const errorData = await airResponse.json()
      console.error('Air Quality API Error:', errorData)
      throw new Error(`Failed to fetch air quality data: ${errorData.message || airResponse.statusText}`)
    }

    const airData = await airResponse.json()
    const components = airData.list[0].components
    const owmAqi = airData.list[0].main.aqi

    // Convert to US AQI scale
    const aqi = convertToUSAQI(owmAqi, components.pm2_5, components.pm10)

    // Determine AQI level
    let level: string
    if (aqi <= 50) level = 'good'
    else if (aqi <= 100) level = 'moderate'
    else if (aqi <= 150) level = 'unhealthy-sensitive'
    else if (aqi <= 200) level = 'unhealthy'
    else if (aqi <= 300) level = 'very-unhealthy'
    else level = 'hazardous'

    // Build pollutants array
    const pollutants = [
      { name: 'PM2.5', value: Math.round(components.pm2_5 * 10) / 10, unit: 'μg/m³' },
      { name: 'PM10', value: Math.round(components.pm10 * 10) / 10, unit: 'μg/m³' },
      { name: 'O3', value: Math.round(components.o3 * 10) / 10, unit: 'μg/m³' },
      { name: 'NO2', value: Math.round(components.no2 * 10) / 10, unit: 'μg/m³' },
      { name: 'CO', value: Math.round(components.co / 100) / 10, unit: 'mg/m³' },
      { name: 'SO2', value: Math.round(components.so2 * 10) / 10, unit: 'μg/m³' },
    ]

    // Find main pollutant (highest relative concentration)
    const mainPollutant = components.pm2_5 > 35 ? 'PM2.5' : 
                         components.pm10 > 50 ? 'PM10' :
                         components.o3 > 100 ? 'O3' :
                         components.no2 > 40 ? 'NO2' : 'PM2.5'

    return NextResponse.json({
      aqi,
      level,
      mainPollutant,
      pollutants,
      timestamp: new Date().toISOString(),
      location: {
        latitude: parseFloat(coords.lat),
        longitude: parseFloat(coords.lon),
        name: locationName,
      },
    })
  } catch (error) {
    console.error('Air quality API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch air quality data' },
      { status: 500 }
    )
  }
}
