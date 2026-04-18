'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useTranslation } from '@/hooks/use-translation'
import type { DetailedWeatherData } from '@/types'
import { 
  Cloud, 
  Droplets, 
  Wind, 
  MapPin, 
  RefreshCw, 
  AlertCircle,
  Clock,
  Thermometer
} from 'lucide-react'

const DEFAULT_CITY = "Kigali"

export function WeatherWidget() {
  const [weather, setWeather] = useState<DetailedWeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const { t } = useTranslation()

  // Update clock every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const fetchWeather = useCallback(async (lat?: number, lon?: number) => {
    try {
      setLoading(true)
      setError(null)

      // Fetch from our internal secure API route instead of directly from OpenWeatherMap
      // This keeps your API Key secret on the server
      let url = `/api/weather?`
      if (lat && lon) {
        url += `lat=${lat}&lon=${lon}`
      } else {
        url += `city=${DEFAULT_CITY}`
      }

      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error('Failed to fetch weather')
      }

      const data = await response.json()
      
      setWeather({
        city: data.locationName,
        temp: data.temperature,
        feelsLike: data.temperature, // Using temp as feelsLike if not provided by internal API
        description: data.condition,
        icon: `https://openweathermap.org/img/wn/10d@2x.png`, // Placeholder icon logic
        humidity: data.humidity,
        windSpeed: data.windSpeed,
        timestamp: new Date()
      })
    } catch (err) {
      console.error(err)
      setError("Failed to load weather")
    } finally {
      setLoading(false)
    }
  }, [])

  const initWeather = useCallback(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude)
        },
        () => fetchWeather() // Fallback
      )
    } else {
      fetchWeather()
    }
  }, [fetchWeather])

  useEffect(() => {
    initWeather()
    const interval = setInterval(() => initWeather(), 30000)
    return () => clearInterval(interval)
  }, [initWeather])

  const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const formatDate = (date: Date) => date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })

  if (loading && !weather) {
    return (
      <Card className="border-0 shadow-lg overflow-hidden bg-gradient-to-br from-sky-500/10 to-primary/5">
        <div className="p-6 space-y-4">
          <Skeleton className="h-4 w-32" />
          <div className="flex justify-between items-center">
            <Skeleton className="h-12 w-24" />
            <Skeleton className="h-16 w-16 rounded-full" />
          </div>
          <Skeleton className="h-20 w-full" />
        </div>
      </Card>
    )
  }

  if (error && !weather) {
    return (
      <Card className="border-destructive/20 bg-destructive/5">
        <CardContent className="p-6 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-10 h-10 text-destructive mb-2" />
          <p className="text-destructive font-medium">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={initWeather}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!weather) return null

  return (
    <Card className="border-0 shadow-xl overflow-hidden bg-gradient-to-br from-white to-sky-50 dark:from-slate-950 dark:to-slate-900">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 text-primary mb-1">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase tracking-wider">{weather.city}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span className="text-xs">{formatDate(currentTime)} | {formatTime(currentTime)}</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={initWeather} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-baseline gap-1">
            <span className="text-6xl font-bold tracking-tighter text-foreground">{weather.temp}</span>
            <span className="text-3xl font-light text-primary">°C</span>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
            <Cloud className="w-16 h-16 text-primary relative z-10" />
          </div>
        </div>

        <div className="mb-6">
          <p className="text-lg font-medium text-foreground capitalize">{weather.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
          <div className="bg-secondary/30 rounded-xl p-3">
            <div className="flex items-center gap-2 text-primary mb-1">
              <Droplets className="w-4 h-4" />
              <span className="text-xs font-medium uppercase">{t('humidity')}</span>
            </div>
            <p className="text-xl font-bold text-foreground">{weather.humidity}%</p>
          </div>
          <div className="bg-secondary/30 rounded-xl p-3">
            <div className="flex items-center gap-2 text-primary mb-1">
              <Wind className="w-4 h-4" />
              <span className="text-xs font-medium uppercase">{t('wind')}</span>
            </div>
            <p className="text-xl font-bold text-foreground">{weather.windSpeed} <span className="text-xs font-normal">km/h</span></p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
