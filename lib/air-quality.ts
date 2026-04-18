import type { AQILevel, AirQualityData, WeatherData, HealthTip, Pollutant, Language } from '@/types'
import { translations, type TranslationKey } from './translations'

export function getAQILevel(aqi: number): AQILevel {
  if (aqi <= 50) return 'good'
  if (aqi <= 100) return 'moderate'
  if (aqi <= 150) return 'unhealthy-sensitive'
  if (aqi <= 200) return 'unhealthy'
  if (aqi <= 300) return 'very-unhealthy'
  return 'hazardous'
}

export function getAQIColor(level: AQILevel): string {
  const colors: Record<AQILevel, string> = {
    'good': 'bg-aqi-good',
    'moderate': 'bg-aqi-moderate',
    'unhealthy-sensitive': 'bg-aqi-unhealthy-sensitive',
    'unhealthy': 'bg-aqi-unhealthy',
    'very-unhealthy': 'bg-aqi-very-unhealthy',
    'hazardous': 'bg-aqi-hazardous',
  }
  return colors[level]
}

export function getAQITextColor(level: AQILevel): string {
  const colors: Record<AQILevel, string> = {
    'good': 'text-aqi-good',
    'moderate': 'text-aqi-moderate',
    'unhealthy-sensitive': 'text-aqi-unhealthy-sensitive',
    'unhealthy': 'text-aqi-unhealthy',
    'very-unhealthy': 'text-aqi-very-unhealthy',
    'hazardous': 'text-aqi-hazardous',
  }
  return colors[level]
}

export function getAQILabel(level: AQILevel, lang: Language = 'en'): string {
  const levelKeyMap: Record<AQILevel, TranslationKey> = {
    'good': 'good',
    'moderate': 'moderate',
    'unhealthy-sensitive': 'unhealthy_sensitive',
    'unhealthy': 'unhealthy',
    'very-unhealthy': 'very_unhealthy',
    'hazardous': 'hazardous',
  }
  return translations[lang][levelKeyMap[level]] || translations['en'][levelKeyMap[level]]
}

export function getAQIDescription(level: AQILevel, lang: Language = 'en'): string {
  const descKeyMap: Record<AQILevel, TranslationKey> = {
    'good': 'aqi_good_desc',
    'moderate': 'aqi_moderate_desc',
    'unhealthy-sensitive': 'aqi_sensitive_desc',
    'unhealthy': 'aqi_unhealthy_desc',
    'very-unhealthy': 'aqi_very_unhealthy_desc',
    'hazardous': 'aqi_hazardous_desc',
  }
  return translations[lang][descKeyMap[level]] || translations['en'][descKeyMap[level]]
}

export function getHealthTips(
  level: AQILevel, 
  hasHealthConditions: boolean = false, 
  lang: Language = 'en', 
  pollutants: Pollutant[] = []
): HealthTip[] {
  const tips: HealthTip[] = []
  const t = (key: TranslationKey) => translations[lang][key] || translations['en'][key]

  const pm25 = pollutants.find(p => p.name === 'PM2.5')?.value || 0
  const no2 = pollutants.find(p => p.name === 'NO2')?.value || 0
  const o3 = pollutants.find(p => p.name === 'O3')?.value || 0

  // 1. General AQI Based Tips
  if (level === 'good') {
    tips.push({ id: 'g1', title: t('tip_outdoor_title'), description: t('tip_outdoor_desc'), icon: 'activity', priority: 'low' })
    tips.push({ id: 'g2', title: t('tip_ventilation_title'), description: t('tip_ventilation_desc'), icon: 'wind', priority: 'low' })
  } else if (level === 'moderate') {
    tips.push({ id: 'm1', title: t('tip_sensitive_title'), description: t('tip_sensitive_desc'), icon: 'alert-circle', priority: 'medium' })
    tips.push({ id: 'm2', title: t('tip_hydrate_title'), description: t('tip_hydrate_desc'), icon: 'droplet', priority: 'low' })
  } else {
    tips.push({ id: 'u1', title: t('tip_mask_title'), description: t('tip_mask_desc'), icon: 'shield', priority: 'high' })
    tips.push({ id: 'u2', title: t('tip_windows_title'), description: t('tip_windows_desc'), icon: 'home', priority: 'high' })
    tips.push({ id: 'u3', title: t('tip_exercise_title'), description: t('tip_exercise_desc'), icon: 'activity', priority: 'high' })
  }

  // 2. Pollutant Specific Tips
  if (pm25 > 35) {
    tips.push({ id: 'p1', title: 'PM2.5 Alert', description: 'Fine particles are high. Use an air purifier if available.', icon: 'wind', priority: 'high' })
  }
  if (no2 > 100) {
    tips.push({ id: 'n1', title: t('tip_no2_title'), description: t('tip_no2_desc'), icon: 'alert-triangle', priority: 'high' })
  }
  if (o3 > 120) {
    tips.push({ id: 'o1', title: t('tip_o3_title'), description: t('tip_o3_desc'), icon: 'sun', priority: 'high' })
  }

  // 3. Activity & Hygiene Tips (Dynamic)
  if (level !== 'good') {
    tips.push({ id: 'h1', title: t('tip_shower_title'), description: t('tip_shower_desc'), icon: 'droplet', priority: 'medium' })
    tips.push({ id: 'h2', title: t('tip_cleaning_title'), description: t('tip_cleaning_desc'), icon: 'shield', priority: 'low' })
  }

  // 4. Health Profile Based Tips
  if (hasHealthConditions) {
    tips.push({ id: 's1', title: t('tip_medication_title'), description: t('tip_medication_desc'), icon: 'pill', priority: 'high' })
    tips.push({ id: 's2', title: t('tip_elderly_title'), description: t('tip_elderly_desc'), icon: 'heart', priority: 'high' })
  }

  return tips
}

// Simulated data generators for demo
export function generateMockAirQuality(locationName?: string): AirQualityData {
  const aqi = Math.floor(Math.random() * 200) + 20
  const pollutants: Pollutant[] = [
    { name: 'PM2.5', value: Math.floor(Math.random() * 100) + 5, unit: 'μg/m³' },
    { name: 'PM10', value: Math.floor(Math.random() * 150) + 10, unit: 'μg/m³' },
    { name: 'O3', value: Math.floor(Math.random() * 100) + 20, unit: 'ppb' },
    { name: 'NO2', value: Math.floor(Math.random() * 60) + 5, unit: 'ppb' },
    { name: 'CO', value: (Math.random() * 5 + 0.5).toFixed(1) as unknown as number, unit: 'ppm' },
  ]

  return {
    aqi,
    level: getAQILevel(aqi),
    mainPollutant: pollutants[0].name,
    pollutants,
    timestamp: new Date(),
    location: {
      latitude: 0,
      longitude: 0,
      name: locationName || 'Current Location',
    },
  }
}

export function generateMockWeather(): WeatherData {
  const conditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Rainy', 'Windy']
  const icons = ['sun', 'cloud-sun', 'cloud', 'cloud-rain', 'wind']
  const idx = Math.floor(Math.random() * conditions.length)

  return {
    temperature: Math.floor(Math.random() * 20) + 15,
    humidity: Math.floor(Math.random() * 40) + 40,
    windSpeed: Math.floor(Math.random() * 20) + 5,
    condition: conditions[idx],
    icon: icons[idx],
  }
}
