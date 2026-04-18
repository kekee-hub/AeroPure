import type { Route, AQILevel, Language } from '@/types'
import { getAQILevel } from './air-quality'
import { translations, type TranslationKey } from './translations'

interface Coordinates {
  lat: number
  lng: number
}

// Calculate Haversine distance in km
function calculateDistance(start: Coordinates, end: Coordinates): number {
  const R = 6371 // Earth radius in km
  const dLat = (end.lat - start.lat) * (Math.PI / 180)
  const dLon = (end.lng - start.lng) * (Math.PI / 180)
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(start.lat * (Math.PI / 180)) * Math.cos(end.lat * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function generateDynamicRoutes(
  from: string, 
  to: string, 
  startCoords: Coordinates, 
  endCoords: Coordinates
): Route[] {
  const baseDistance = calculateDistance(startCoords, endCoords)
  
  // Create 3 varied routes
  return [
    {
      id: 'r-fastest',
      name: 'Fastest Route',
      distance: `${(baseDistance * 1.05).toFixed(1)} km`,
      duration: `${Math.round(baseDistance * 2.5)} min`,
      avgAqi: Math.floor(Math.random() * 50) + 70, // Usually more traffic = higher AQI
      aqiLevel: 'moderate',
      pm25: Math.floor(Math.random() * 20) + 25,
      no2: Math.floor(Math.random() * 30) + 40,
      isRecommended: false,
    },
    {
      id: 'r-clean',
      name: 'Clean Air Path',
      distance: `${(baseDistance * 1.3).toFixed(1)} km`, // Longer distance
      duration: `${Math.round(baseDistance * 3.2)} min`,
      avgAqi: Math.floor(Math.random() * 25) + 15, // Low AQI
      aqiLevel: 'good',
      pm25: Math.floor(Math.random() * 10) + 5,
      no2: Math.floor(Math.random() * 10) + 5,
      isRecommended: true,
    },
    {
      id: 'r-balanced',
      name: 'Alternative Way',
      distance: `${(baseDistance * 1.15).toFixed(1)} km`,
      duration: `${Math.round(baseDistance * 2.8)} min`,
      avgAqi: Math.floor(Math.random() * 30) + 45,
      aqiLevel: 'moderate',
      pm25: Math.floor(Math.random() * 15) + 15,
      no2: Math.floor(Math.random() * 20) + 25,
      isRecommended: false,
    }
  ].map(route => ({
    ...route,
    aqiLevel: getAQILevel(route.avgAqi)
  }))
}

export function getRouteRecommendation(routes: Route[], hasHealthConditions: boolean = false, lang: Language = 'en'): string {
  if (routes.length === 0) return ''
  
  const t = (key: TranslationKey) => translations[lang][key] || translations['en'][key]
  
  const cleanestRoute = [...routes].sort((a, b) => a.avgAqi - b.avgAqi)[0]
  const fastestRoute = [...routes].sort((a, b) => {
    const durA = parseInt(a.duration)
    const durB = parseInt(b.duration)
    return durA - durB
  })[0]

  if (hasHealthConditions) {
    // For respiratory conditions, ALWAYS prioritize the route with the lowest PM2.5
    const safeRoute = [...routes].sort((a, b) => (a.pm25 || 0) - (b.pm25 || 0))[0]
    
    if (safeRoute.pm25 && safeRoute.pm25 > 25) {
      return t('rec_mask')
    }
    
    return `${t('rec_cleanest').replace('${name}', safeRoute.name)} - This path has the lowest concentration of fine particles (PM2.5).`
  }

  if (cleanestRoute.id === fastestRoute.id) {
    return t('rec_fastest_cleanest')
  }
  
  return t('rec_general').replace('${name}', cleanestRoute.name)
}
