'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { getAQILabel, getAQIDescription } from '@/lib/air-quality'
import type { Route, Language } from '@/types'

interface Coordinates {
  lat: number
  lng: number
}

interface RouteMapProps {
  fromLocation: string
  toLocation: string
  routes: Route[]
  selectedRoute: Route | null
  onSelectRoute: (route: Route) => void
  fromCoords?: Coordinates | null
  toCoords?: Coordinates | null
}

const AQI_COLORS = {
  good: '#34d399',
  moderate: '#fbbf24',  
  unhealthySensitive: '#fb923c',
  unhealthy: '#dc2626',
  veryUnhealthy: '#a855f7',
  hazardous: '#7f1d1d',
  selected: '#0ea5e9',
}

function getRouteColor(aqi: number, isSelected: boolean): string {
  if (isSelected) return AQI_COLORS.selected
  if (aqi <= 50) return AQI_COLORS.good
  if (aqi <= 100) return AQI_COLORS.moderate
  if (aqi <= 150) return AQI_COLORS.unhealthySensitive
  if (aqi <= 200) return AQI_COLORS.unhealthy
  if (aqi <= 300) return AQI_COLORS.veryUnhealthy
  return AQI_COLORS.hazardous
}

export function RouteMap({ 
  fromLocation, 
  toLocation, 
  routes, 
  selectedRoute, 
  onSelectRoute,
  fromCoords,
  toCoords
}: RouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const routeLayersRef = useRef<L.Polyline[]>([])
  const markersRef = useRef<L.Marker[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [mapLoaded, setMapLoaded] = useState(false)
  const { t, lang } = useTranslation()

  const defaultFrom: Coordinates = fromCoords || { lat: -1.9403, lng: 30.0618 }
  const defaultTo: Coordinates = toCoords || { lat: -1.9650, lng: 30.1300 }

  useEffect(() => {
    const loadLeaflet = async () => {
      if (typeof window === 'undefined') return
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link')
        link.id = 'leaflet-css'
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
      }
      if (!window.L) {
        const script = document.createElement('script')
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
        script.onload = () => setMapLoaded(true)
        document.head.appendChild(script)
      } else {
        setMapLoaded(true)
      }
    }
    loadLeaflet()
  }, [])

  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !window.L) return
    if (!mapInstanceRef.current) {
      const L = window.L
      mapInstanceRef.current = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView([defaultFrom.lat, defaultFrom.lng], 13)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(mapInstanceRef.current)
      L.control.zoom({ position: 'bottomright' }).addTo(mapInstanceRef.current)
    }
    setIsLoading(false)
  }, [mapLoaded, defaultFrom.lat, defaultFrom.lng])

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L || routes.length === 0) return

    const L = window.L
    const map = mapInstanceRef.current

    routeLayersRef.current.forEach(layer => map.removeLayer(layer))
    markersRef.current.forEach(marker => map.removeLayer(marker))
    routeLayersRef.current = []
    markersRef.current = []

    const startCoords = fromCoords || defaultFrom
    const endCoords = toCoords || defaultTo

    const startIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="width: 32px; height: 32px; background: #0ea5e9; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><circle cx="12" cy="12" r="3"/></svg></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })

    const endIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="width: 32px; height: 32px; background: #ef4444; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3" fill="#ef4444"/></svg></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    })

    const startMarker = L.marker([startCoords.lat, startCoords.lng], { icon: startIcon })
      .addTo(map)
      .bindPopup(`<b>${t('start')}:</b> ${fromLocation}`)
    markersRef.current.push(startMarker)

    const endMarker = L.marker([endCoords.lat, endCoords.lng], { icon: endIcon })
      .addTo(map)
      .bindPopup(`<b>${t('destination')}:</b> ${toLocation}`)
    markersRef.current.push(endMarker)

    routes.forEach((route, index) => {
      // USE REAL GEOMETRY if available, otherwise fallback to straight line
      const latLngs = (route.geometry && route.geometry.length > 0) 
        ? route.geometry 
        : [[startCoords.lat, startCoords.lng], [endCoords.lat, endCoords.lng]] as [number, number][]
      
      const isSelected = selectedRoute?.id === route.id
      const color = getRouteColor(route.avgAqi, isSelected)

      const polyline = L.polyline(latLngs, {
        color: color,
        weight: isSelected ? 6 : 4,
        opacity: isSelected ? 1 : 0.6,
        lineJoin: 'round',
        lineCap: 'round',
      }).addTo(map)

      polyline.on('click', () => {
        onSelectRoute(route)
      })

      const routeLabel = route.name === 'Fastest Route' ? t('route_fastest') : (route.name === 'Clean Air Path' ? t('route_clean') : t('route_alt'))

      polyline.bindTooltip(`
        <div style="text-align: center; padding: 4px;">
          <b>${routeLabel}</b><br/>
          AQI: ${route.avgAqi} | ${route.duration}
        </div>
      `, { 
        sticky: true,
        className: 'route-tooltip'
      })

      routeLayersRef.current.push(polyline)
    })

    const allPoints: [number, number][] = [
      [startCoords.lat, startCoords.lng],
      [endCoords.lat, endCoords.lng],
    ]
    map.fitBounds(L.latLngBounds(allPoints).pad(0.2))

  }, [routes, selectedRoute, fromLocation, toLocation, fromCoords, toCoords, onSelectRoute, defaultFrom, defaultTo, t])

  return (
    <div className="relative w-full h-[420px] rounded-xl overflow-hidden border border-border shadow-lg">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
      
      <div className="absolute bottom-14 left-3 bg-card/95 backdrop-blur-sm rounded-lg p-2 text-xs shadow-lg border border-border z-[1000]">
        <div className="font-semibold mb-1 text-foreground">{t('air_quality')}</div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-aqi-good" />
            <span className="text-muted-foreground">{t('good')} (0-50)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-aqi-moderate" />
            <span className="text-muted-foreground">{t('moderate')} (51-100)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-aqi-unhealthy-sensitive" />
            <span className="text-muted-foreground">{t('unhealthy_sensitive')} (101-150)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-aqi-unhealthy" />
            <span className="text-muted-foreground">{t('unhealthy')} (151-200)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-aqi-very-unhealthy" />
            <span className="text-muted-foreground">{t('very_unhealthy')} (201+)</span>
          </div>
        </div>
      </div>

      <div className="absolute top-3 left-3 right-3 bg-card/95 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-border z-[1000]">
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-center gap-1 pt-1">
            <div className="w-3 h-3 rounded-full bg-sky-500 border-2 border-white shadow" />
            <div className="w-0.5 h-6 bg-border" />
            <div className="w-3 h-3 rounded-full bg-red-500 border-2 border-white shadow" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground font-medium uppercase">{t('from')}</div>
            <div className="text-sm font-semibold text-foreground truncate">{fromLocation || t('start_point')}</div>
            
            <div className="text-xs text-muted-foreground font-medium mt-2 uppercase">{t('to')}</div>
            <div className="text-sm font-semibold text-foreground truncate">{toLocation || t('destination')}</div>
            
            {selectedRoute && (
              <div className="mt-3 pt-3 border-t border-border">
                <div className="text-xs text-muted-foreground font-medium mb-1 uppercase">{t('route_selected')}</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-primary">
                    {selectedRoute.name === 'Fastest Route' ? t('route_fastest') : (selectedRoute.name === 'Clean Air Path' ? t('route_clean') : t('route_alt'))}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground">{selectedRoute.distance}</span>
                    <span className="text-muted-foreground">|</span>
                    <span className="text-muted-foreground">{selectedRoute.duration}</span>
                  </div>
                </div>
                <div className="mt-2 text-xs leading-relaxed">
                  <span className="font-medium">
                    {getAQIDescription(selectedRoute.aqiLevel, lang)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

declare global {
  interface Window {
    L: typeof import('leaflet')
  }
}
