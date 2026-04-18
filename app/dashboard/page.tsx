'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { AQIDisplay } from '@/components/air-quality/aqi-display'
import { WeatherCard } from '@/components/air-quality/weather-card'
import { PollutantsCard } from '@/components/air-quality/pollutants-card'
import { HealthTips } from '@/components/air-quality/health-tips'
import { LocationHeader } from '@/components/air-quality/location-header'
import { BottomNav } from '@/components/navigation/bottom-nav'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { generateMockAirQuality, generateMockWeather, getHealthTips } from '@/lib/air-quality'
import { useTranslation } from '@/hooks/use-translation'
import type { AirQualityData, WeatherData } from '@/types'
import { Wind, LogOut, Loader2, RefreshCw, Navigation, AlertTriangle, ShieldAlert, Zap, Search } from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const { user, profile, logout, isLoading: authLoading } = useAuth()
  const { t, lang } = useTranslation()
  
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null)
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [locationName, setLocationName] = useState('')
  const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null)
  const [isUsingRealData, setIsUsingRealData] = useState(false)
  const [gpsStatus, setGpsStatus] = useState<'searching' | 'active' | 'denied' | 'error' | 'insecure'>('searching')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  
  const watchId = useRef<number | null>(null)

  const fetchRealTimeData = useCallback(async (lat: number, lon: number) => {
    try {
      const [weatherRes, aqRes] = await Promise.all([
        fetch(`/api/weather?lat=${lat}&lon=${lon}`),
        fetch(`/api/air-quality?lat=${lat}&lon=${lon}`),
      ])

      if (weatherRes.ok && aqRes.ok) {
        const weatherData = await weatherRes.json()
        const aqData = await aqRes.json()
        setWeather(weatherData)
        setAirQuality(aqData)
        setIsUsingRealData(true)
        setLastUpdated(new Date())
        return true
      }
      return false
    } catch {
      return false
    }
  }, [])

  const loadMockData = useCallback((location?: string) => {
    const name = location || t('current_location_label')
    setAirQuality(generateMockAirQuality(name))
    setWeather(generateMockWeather())
    setIsUsingRealData(false)
    setLastUpdated(new Date())
    setLocationName(name)
  }, [t])

  const startTracking = useCallback(() => {
    if (watchId.current !== null) return

    setGpsStatus('searching')

    if (typeof window !== 'undefined' && !window.isSecureContext && window.location.hostname !== 'localhost') {
      setGpsStatus('insecure')
      loadMockData(t('kigali_rwanda'))
      return
    }

    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      watchId.current = navigator.geolocation.watchPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          setCoordinates({ lat: latitude, lon: longitude })
          setGpsStatus('active')
          
          // Only show refreshing on the first load or manual refresh
          const success = await fetchRealTimeData(latitude, longitude)
          if (!success) loadMockData(t('current_location_label'))
          
          try {
            const res = await fetch(`/api/geocode?lat=${latitude}&lon=${longitude}`)
            if (res.ok) {
              const data = await res.json()
              setLocationName(data.name || t('current_location_label'))
            }
          } catch {}
        },
        (error) => {
          console.error("GPS Error:", error)
          setGpsStatus(error.code === 1 ? 'denied' : 'error')
          if (!coordinates) {
            setCoordinates({ lat: -1.9403, lon: 30.0618 })
            loadMockData(t('kigali_rwanda'))
          }
        },
        { timeout: 15000, enableHighAccuracy: true, maximumAge: 30000 }
      )
    } else {
      setGpsStatus('error')
      loadMockData(t('kigali_rwanda'))
    }
  }, [fetchRealTimeData, loadMockData, t, coordinates])

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }
    if (!authLoading && user) {
      startTracking()
    }

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current)
      }
    }
  }, [user, authLoading, router, startTracking])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    if (coordinates) {
      await fetchRealTimeData(coordinates.lat, coordinates.lon)
    } else {
      startTracking()
    }
    setIsRefreshing(false)
  }

  const handleSearch = async (location: string) => {
    // If user searches, we stop watching GPS to focus on the destination
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current)
      watchId.current = null
    }

    setIsRefreshing(true)
    setGpsStatus('searching')
    setLocationName(location)
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(location)}`)
      if (res.ok) {
        const data = await res.json()
        if (data.lat && data.lon) {
          setCoordinates({ lat: data.lat, lon: data.lon })
          setGpsStatus('active')
          const success = await fetchRealTimeData(data.lat, data.lon)
          if (!success) loadMockData(location)
          setIsRefreshing(false)
          return
        }
      }
    } catch {}
    setGpsStatus('error')
    loadMockData(location)
    setIsRefreshing(false)
  }

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) return null

  // Extract pollutants for specific health advice
  const pollutants = airQuality?.pollutants || []
  const hasHealthConditions = (profile?.healthConditions?.length ?? 0) > 0
  const healthTips = airQuality ? getHealthTips(airQuality.level, hasHealthConditions, lang, pollutants) : []

  return (
    <div className="min-h-screen bg-background pb-24">
      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Mobile Header (sticky) */}
        <header className="sticky top-0 z-40 bg-card border-b border-border py-3 flex items-center justify-between px-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Wind className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">AeroPure</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{t('hi')}, {user.name}</span>
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={handleLogout} className="h-12 w-12">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* GPS Status and Search - Always visible, responsive width */}
        <div className="md:col-span-full lg:col-span-2 flex flex-col gap-6"> {/* Occupy full width on desktop */}
          <Card className={`border-0 shadow-md rounded-2xl ${gpsStatus === 'active' ? 'bg-sky-500/10' : 'bg-primary/5'}`}>
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${gpsStatus === 'active' ? 'bg-sky-500/20 text-sky-600' : 'bg-primary/20 text-primary'}`}>
                  {gpsStatus === 'active' ? <Zap className="w-5 h-5 animate-pulse" /> : <Navigation className="w-5 h-5" />}
                </div>
                <div>
                  <p className="text-base font-semibold">
                    {gpsStatus === 'active' ? 'Live Tracking Active' : 'GPS Standby'}
                  </p>
                  <p className="text-sm text-muted-foreground uppercase tracking-widest">
                    {locationName || 'Detecting Location...'}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={handleRefresh} disabled={isRefreshing} className="h-12 w-12">
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </CardContent>
          </Card>

          {/* Location Header with Search - Full width on all devices */}
          <LocationHeader
            locationName={locationName || t('current_location_label')}
            onRefresh={handleRefresh}
            onSearch={handleSearch}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
            className="md:order-1"
          />

          {/* Security & Permissions Alerts - Full width, responsive */}
          {gpsStatus === 'insecure' && (
            <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-base text-amber-700 flex gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <p>Please use <b>localhost:3000</b> for real-time tracking.</p>
            </div>
          )}
          {gpsStatus === 'denied' && (
            <Card className="border-destructive/50 bg-destructive/10 md:col-span-full rounded-2xl">
              <CardContent className="p-6 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="text-base font-bold text-destructive">Location Access Denied</p>
                  <p className="text-base text-destructive/80 leading-relaxed">
                    Please enable location permissions in your browser settings for this site and click refresh.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

        </div>

        {/* Dynamic Cards - Grid layout on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6 md:col-span-2 lg:col-span-1">
          {weather && <WeatherCard data={weather} />}
          {airQuality && <AQIDisplay data={airQuality} />}
          {healthTips.length > 0 && <HealthTips tips={healthTips} />}
          {airQuality && <PollutantsCard pollutants={airQuality.pollutants} />}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
