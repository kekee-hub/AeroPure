export interface User {
  id: string
  email: string
  name: string
  createdAt: Date
}

export interface UserProfile {
  id: string
  userId: string
  fullName: string
  phone?: string
  currentLocation?: string
  homeAddress?: string
  workAddress?: string
  healthConditions: HealthCondition[]
  emergencyContact?: string
  notificationsEnabled: boolean
  language?: Language
}

export interface HealthCondition {
  id: string
  name: string
  severity: 'mild' | 'moderate' | 'severe'
}

export interface AirQualityData {
  aqi: number
  level: AQILevel
  mainPollutant: string
  pollutants: Pollutant[]
  timestamp: Date
  location: Location
}

export type AQILevel = 'good' | 'moderate' | 'unhealthy-sensitive' | 'unhealthy' | 'very-unhealthy' | 'hazardous'

export type Language = 'en' | 'rw' | 'fr' | 'es' | 'zh' | 'ar' | 'pt' | 'bn' | 'ru' | 'ja' | 'hi'

export interface Pollutant {
  name: string
  value: number
  unit: string
}

export interface WeatherData {
  temperature: number
  humidity: number
  windSpeed: number
  condition: string
  icon: string
}

export interface DetailedWeatherData {
  city: string
  temp: number
  description: string
  icon: string
  humidity: number
  windSpeed: number
  feelsLike: number
  timestamp: Date
}

export interface Location {
  latitude: number
  longitude: number
  name?: string
  address?: string
}

export interface HealthTip {
  id: string
  title: string
  description: string
  icon: string
  priority: 'low' | 'medium' | 'high'
  forConditions?: string[]
}

export interface Route {
  id: string
  name: string
  distance: string
  duration: string
  avgAqi: number
  aqiLevel: AQILevel
  isRecommended: boolean
  pm25?: number
  no2?: number
  geometry?: [number, number][]
}

export interface TravelPlan {
  id: string
  from: Location
  to: Location
  departureTime?: Date
  routes: Route[]
}
