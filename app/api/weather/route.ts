import { NextResponse } from 'next/server'

const API_KEY = process.env.OPENWEATHERMAP_API_KEY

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
    }

    if (!coords.lat || !coords.lon) {
      return NextResponse.json(
        { error: 'Coordinates or city name required' },
        { status: 400 }
      )
    }

    // Fetch weather data
    const weatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${API_KEY}`
    )
    
    if (!weatherResponse.ok) {
      const errorData = await weatherResponse.json()
      console.error('OpenWeatherMap Error:', errorData)
      throw new Error(`Failed to fetch weather data: ${errorData.message || weatherResponse.statusText}`)
    }

    const weatherData = await weatherResponse.json()

    // Map weather condition to icon
    const conditionMap: Record<string, { condition: string; icon: string }> = {
      'Clear': { condition: 'Sunny', icon: 'sun' },
      'Clouds': { condition: 'Cloudy', icon: 'cloud' },
      'Rain': { condition: 'Rainy', icon: 'cloud-rain' },
      'Drizzle': { condition: 'Light Rain', icon: 'cloud-drizzle' },
      'Thunderstorm': { condition: 'Thunderstorm', icon: 'cloud-lightning' },
      'Snow': { condition: 'Snowy', icon: 'cloud-snow' },
      'Mist': { condition: 'Misty', icon: 'cloud-fog' },
      'Fog': { condition: 'Foggy', icon: 'cloud-fog' },
      'Haze': { condition: 'Hazy', icon: 'cloud' },
    }

    const mainWeather = weatherData.weather[0]?.main || 'Clear'
    const mapped = conditionMap[mainWeather] || { condition: mainWeather, icon: 'cloud' }

    return NextResponse.json({
      temperature: Math.round(weatherData.main.temp),
      humidity: weatherData.main.humidity,
      windSpeed: Math.round(weatherData.wind.speed * 3.6), // Convert m/s to km/h
      condition: mapped.condition,
      icon: mapped.icon,
      locationName: weatherData.name,
      country: weatherData.sys.country,
    })
  } catch (error) {
    console.error('Weather API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch weather data' },
      { status: 500 }
    )
  }
}
