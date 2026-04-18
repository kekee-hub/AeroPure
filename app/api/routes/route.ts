import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const startLat = searchParams.get('startLat')
  const startLon = searchParams.get('startLon')
  const endLat = searchParams.get('endLat')
  const endLon = searchParams.get('endLon')

  if (!startLat || !startLon || !endLat || !endLon) {
    return NextResponse.json({ error: 'Start and end coordinates required' }, { status: 400 })
  }

  try {
    // Request up to 3 alternative walking routes
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/walking/${startLon},${startLat};${endLon},${endLat}?overview=full&geometries=geojson&alternatives=true`
    )

    if (!response.ok) {
      throw new Error('OSRM routing failed')
    }

    const data = await response.json()

    if (!data.routes || data.routes.length === 0) {
      return NextResponse.json({ error: 'No route found' }, { status: 404 })
    }

    // Map all returned routes to our format
    const processedRoutes = data.routes.map((route: any) => ({
      distance: (route.distance / 1000).toFixed(1),
      duration: Math.round(route.duration / 60),
      geometry: route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]])
    }))

    return NextResponse.json({ routes: processedRoutes })
  } catch (error) {
    console.error('Routing API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
