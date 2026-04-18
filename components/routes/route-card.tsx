'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getAQIColor, getAQITextColor, getAQILabel } from '@/lib/air-quality'
import { useTranslation } from '@/hooks/use-translation'
import type { Route } from '@/types'
import { 
  Clock, 
  Map as MapIcon, 
  ShieldCheck, 
  Info,
  Wind,
  Droplets,
  AlertTriangle
} from 'lucide-react'

interface RouteCardProps {
  route: Route
  isSelected: boolean
  onSelect: (route: Route) => void
}

export function RouteCard({ route, isSelected, onSelect }: RouteCardProps) {
  const { t, lang } = useTranslation()
  const aqiColor = getAQIColor(route.aqiLevel)
  const aqiTextColor = getAQITextColor(route.aqiLevel)
  const aqiLabel = getAQILabel(route.aqiLevel, lang)

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 border-2 ${
        isSelected ? 'border-primary ring-2 ring-primary/20 shadow-lg' : 'border-transparent hover:border-border hover:shadow-md'
      }`}
      onClick={() => onSelect(route)}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="space-y-1">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              {route.name === 'Fastest Route' ? t('route_fastest') : (route.name === 'Clean Air Path' ? t('route_clean') : t('route_alt'))}
              {route.avgAqi < 40 && (
                <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0">
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  {t('route_clean')}
                </Badge>
              )}
            </h3>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapIcon className="w-3 h-3" />
                {route.distance}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {route.duration}
              </span>
            </div>
          </div>
          
          <div className="text-right">
            <div className={`text-2xl font-black ${aqiTextColor}`}>
              {route.avgAqi}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Avg AQI
            </div>
          </div>
        </div>

        {/* Pollutant Breakdown */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase">PM2.5</span>
            <span className={`text-xs font-bold ${route.pm25 && route.pm25 > 25 ? 'text-amber-600' : 'text-foreground'}`}>
              {route.pm25} <span className="text-[9px] font-normal">μg/m³</span>
            </span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase">NO2</span>
            <span className="text-xs font-bold text-foreground">
              {route.no2} <span className="text-[9px] font-normal">ppb</span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${aqiColor}`} />
            <span className="text-xs font-medium text-foreground">{aqiLabel}</span>
          </div>
          
          {isSelected && (
            <Badge className="bg-primary text-primary-foreground animate-in fade-in zoom-in duration-300">
              {t('selected')}
            </Badge>
          )}
        </div>

        {/* Respiratory Warning */}
        {route.pm25 && route.pm25 > 25 && (
          <div className="mt-3 flex items-start gap-2 p-2 rounded bg-amber-50 dark:bg-amber-950/20 text-[10px] text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/30">
            <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
            <span>High fine particles on this route. Recommended for healthy individuals only.</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
