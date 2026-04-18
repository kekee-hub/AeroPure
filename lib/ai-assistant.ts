import type { Route, UserProfile, WeatherData, AirQualityData, AQILevel, Language } from '@/types'
import { translations, type TranslationKey } from './translations'

export interface AIAnalysis {
  status: 'safe' | 'caution' | 'avoid'
  guidance: string
  recommendation: string
  actions: string[]
  reason: string
}

export function analyzeTravelSafety(
  routes: Route[],
  profile: UserProfile | null,
  weather: WeatherData | null,
  lang: Language = 'en'
): AIAnalysis {
  const t = (key: TranslationKey) => translations[lang][key] || translations['en'][key]
  
  const hasHealthConditions = (profile?.healthConditions?.length ?? 0) > 0
  const safestRoute = [...routes].sort((a, b) => (a.pm25 || 0) - (b.pm25 || 0))[0]
  const fastestRoute = [...routes].sort((a, b) => parseInt(a.duration) - parseInt(b.duration))[0]
  
  const maxPM25 = Math.max(...routes.map(r => r.pm25 || 0))
  const avgAQI = routes.reduce((acc, r) => acc + r.avgAqi, 0) / routes.length

  let status: 'safe' | 'caution' | 'avoid' = 'safe'
  const actions: string[] = []
  let reason = ''

  if (maxPM25 > 50 || avgAQI > 150) {
    status = 'avoid'
  } else if (maxPM25 > 25 || avgAQI > 100 || hasHealthConditions) {
    status = 'caution'
  }

  if (maxPM25 > 25) actions.push(t('ai_mask_alert'))
  if (weather && (weather.condition.toLowerCase().includes('rain') || weather.windSpeed > 30)) {
    actions.push(t('ai_action_delay'))
  }
  if (status === 'avoid') actions.push(t('ai_action_stay'))

  let recommendation = ''
  if (safestRoute.id === fastestRoute.id) {
    recommendation = t('rec_fastest_cleanest')
    reason = t('ai_reason_clean')
  } else if (hasHealthConditions || safestRoute.pm25! < 15) {
    recommendation = t('rec_cleanest').replace('${name}', safestRoute.name)
    reason = t('ai_recom_desc')
  } else {
    recommendation = t('rec_general').replace('${name}', fastestRoute.name)
    reason = t('ai_reason_fast')
  }

  return { status, guidance: status === 'safe' ? t('ai_safe') : status === 'caution' ? t('ai_caution') : t('ai_avoid'), recommendation, actions, reason }
}

export function getConversationalResponse(
  query: string,
  analysis: AIAnalysis,
  weather: WeatherData | null,
  airQuality: AirQualityData | null,
  lang: Language = 'en'
): string {
  const q = query.toLowerCase()
  const pm25 = airQuality?.pollutants.find(p => p.name === 'PM2.5')?.value || 0
  const aqi = airQuality?.aqi || 0
  
  const safestRoute = analysis.recommendation
  const fastestRoute = "Fastest Route" // In a real app we'd find the name from the routes array

  // 1. Social & Greetings
  if (q === 'hello' || q === 'hi' || q === 'hey') return "Hello! I am your Travel Assistant. How can I help you travel safely today?"
  if (q.includes('thanks') || q.includes('thank you')) return "You're very welcome! Stay safe out there."
  if (q === 'ok' || q === 'okay' || q === 'cool') return "Great. Let me know if you need anything else."

  // 2. Direct Route Requests (Fastest vs Safest)
  if (q.includes('fastest') || q.includes('quickest')) {
    return `The fastest route is the "${fastestRoute}". Note: it has higher pollution (${aqi} AQI). If you want the healthiest air, use the "${safestRoute}".`
  }

  if (q.includes('safest') || q.includes('cleanest') || q.includes('best route')) {
    return `The safest choice is the "${safestRoute}". It has the lowest concentration of pollutants right now.`
  }

  if (q.includes('i want that') || q.includes('give it to me') || q.includes('show it')) {
    return `Understood. I have highlighted the "${safestRoute}" on your map as the best choice.`
  }

  // 3. Health & Equipment
  if (q.includes('mask')) {
    if (aqi > 100 || pm25 > 25) return `Yes, an N95 mask is highly recommended because the air quality index is ${aqi}.`
    return `A mask is not necessary right now. The air quality is ${airQuality?.level || 'good'}.`
  }

  if (q.includes('kid') || q.includes('child')) {
    if (aqi > 100) return "It is better to keep children indoors today. Their lungs are more sensitive to the current pollution."
    return "Yes, it is safe for children to be outside right now."
  }

  // 4. Simple Weather/Data
  if (q.includes('rain')) {
    return weather?.condition.toLowerCase().includes('rain') ? "Yes, it is raining. Take an umbrella." : "No rain is expected right now."
  }

  if (q.includes('temp') || q.includes('hot') || q.includes('cold')) {
    return `The current temperature is ${weather?.temperature}°C.`
  }

  // 5. Short Fallback (No more repetitive paragraphs)
  return "I'm not sure I understand. Are you asking about the fastest route, the safest route, or if you need a mask?"
}
