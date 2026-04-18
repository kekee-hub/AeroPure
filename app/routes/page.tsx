'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { BottomNav } from '@/components/navigation/bottom-nav'
import { ThemeToggle } from '@/components/theme-toggle'
import { RouteCard } from '@/components/routes/route-card'
import { RouteMap } from '@/components/routes/route-map'
import { AIHub } from '@/components/ai/ai-hub'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { generateDynamicRoutes, getRouteRecommendation } from '@/lib/routes'
import { generateMockWeather } from '@/lib/air-quality'
import { useTranslation } from '@/hooks/use-translation'
import type { Route, WeatherData } from '@/types'
import { 
  Wind, 
  LogOut, 
  Loader2, 
  MapPin, 
  Navigation, 
  ArrowRight,
  Info,
  CheckCircle,
  Map,
  List,
  Locate,
  Zap,
  ShieldCheck
} from 'lucide-react'

interface Coordinates {
  lat: number
  lng: number
}

export default function RoutesPage() {
  const router = useRouter()
  const { user, profile, logout, isLoading: authLoading } = useAuth()
  const { t, lang } = useTranslation()
  
  const [fromLocation, setFromLocation] = useState('')
  const [toLocation, setToLocation] = useState('')
  const [fromCoords, setFromCoords] = useState<Coordinates | null>(null)
  const [toCoords, setToCoords] = useState<Coordinates | null>(null)
  const [routes, setRoutes] = useState<Route[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null)
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map')
  const [isGettingLocation, setIsGettingLocation] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }
    if (profile) {
      if (profile.currentLocation) setFromLocation(profile.currentLocation)
      if (profile.workAddress) setToLocation(profile.workAddress)
    }
  }, [user, profile, authLoading, router])

  const geocodeLocation = async (location: string): Promise<Coordinates | null> => {
    try {
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(location)}`)
      if (!response.ok) return null
      const data = await response.json()
      return { lat: data.lat, lng: data.lng }
    } catch {
      return null
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fromLocation.trim() || !toLocation.trim()) return

    setIsSearching(true)
    setSelectedRoute(null)
    
    const [startCoords, endCoords] = await Promise.all([
      geocodeLocation(fromLocation),
      geocodeLocation(toLocation),
    ])
    
    setFromCoords(startCoords)
    setToCoords(endCoords)
    
    if (startCoords && endCoords) {
      try {
        const routeRes = await fetch(
          `/api/routes?startLat=${startCoords.lat}&startLon=${startCoords.lng}&endLat=${endCoords.lat}&endLon=${endCoords.lng}`
        )
        
        if (routeRes.ok) {
          const { routes: apiRoutes } = await routeRes.json()
          
          // Generate our custom health-aware routes
          const baseRoutes = generateDynamicRoutes(
            fromLocation, 
            toLocation, 
            { lat: startCoords.lat, lng: startCoords.lng }, 
            { lat: endCoords.lat, lng: endCoords.lng }
          )

          // Map the real OSRM paths to our 3 specific categories
          const finalRoutes = baseRoutes.map((r, idx) => {
            // Assign a unique real path from OSRM to each of our 3 categories if available
            const realPath = apiRoutes[idx] || apiRoutes[0] 
            return {
              ...r,
              geometry: realPath.geometry,
              distance: `${realPath.distance} km`,
              duration: `${realPath.duration} min`
            }
          })

          setRoutes(finalRoutes)
          // Default to cleanest route for safety
          setSelectedRoute(finalRoutes.find(r => r.id === 'r-clean') || finalRoutes[0])
          
          // Add destination weather analysis
          setWeather(generateMockWeather())
        }
      } catch (err) {
        console.error("Routing error:", err)
      }
    }
    
    setHasSearched(true)
    setIsSearching(false)
  }

  const handleSelectRoute = (route: Route) => {
    setSelectedRoute(route)
  }

  const startNavigation = () => {
    if (selectedRoute && fromCoords && toCoords) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${fromCoords.lat},${fromCoords.lng}&destination=${toCoords.lat},${toCoords.lng}&travelmode=walking`
      window.open(url, '_blank')
    }
  }

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  if (!user) return null

  const hasHealthConditions = (profile?.healthConditions?.length ?? 0) > 0

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Wind className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-xl">{t('route_planner')}</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="h-12 w-12">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        <Card className="border-0 shadow-lg rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-2xl font-semibold flex items-center gap-2">
              <Navigation className="w-6 h-6 text-primary" />
              {t('plan_route')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="space-y-3">
                <Input value={fromLocation} onChange={(e) => setFromLocation(e.target.value)} placeholder={t('from')} className="h-12" />
                <Input value={toLocation} onChange={(e) => setToLocation(e.target.value)} placeholder={t('to')} className="h-12" />
              </div>
              <Button type="submit" className="w-full h-12 text-base" disabled={isSearching}>
                {isSearching ? <Loader2 className="animate-spin mr-2" /> : <Navigation className="mr-2" />}
                {t('find_routes')}
              </Button>
            </form>
          </CardContent>
        </Card>

        {hasSearched && routes.length > 0 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* AI TRAVEL ASSISTANT */}
            <AIHub 
              routes={routes} 
              profile={profile} 
              weather={weather} 
            />

            {/* Real Path Selection Tabs */}
            <div className="flex bg-muted rounded-2xl p-1 gap-1">
              {routes.map((route) => (
                <Button
                  key={route.id}
                  variant={selectedRoute?.id === route.id ? 'default' : 'ghost'}
                  className="flex-1 h-12 flex flex-col items-center justify-center py-1 rounded-xl"
                  onClick={() => handleSelectRoute(route)}
                >
                  <span className="text-xs uppercase font-bold opacity-70">
                    {route.id === 'r-fastest' ? <Zap className="w-3 h-3 inline mr-1" /> : <ShieldCheck className="w-3 h-3 inline mr-1" />}
                    {route.name.split(' ')[0]}
                  </span>
                  <span className="text-sm font-bold">{route.duration}</span>
                </Button>
              ))}
            </div>

            <RouteMap
              fromLocation={fromLocation}
              toLocation={toLocation}
              routes={routes}
              selectedRoute={selectedRoute}
              onSelectRoute={handleSelectRoute}
              fromCoords={fromCoords}
              toCoords={toCoords}
            />

            <div className="space-y-4">
              {routes.map((route) => (
                <RouteCard 
                  key={route.id} 
                  route={route} 
                  isSelected={selectedRoute?.id === route.id} 
                  onSelect={handleSelectRoute} 
                />
              ))}
            </div>

            {selectedRoute && (
              <Button className="w-full h-12 text-lg font-bold shadow-xl rounded-2xl" onClick={startNavigation}>
                <Navigation className="w-5 h-5 mr-2" />
                Start Navigation
              </Button>
            )}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
