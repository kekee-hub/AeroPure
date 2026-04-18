'use client'

import { Card, CardContent } from '@/components/ui/card'
import { getAQIColor, getAQILabel, getAQIDescription } from '@/lib/air-quality'
import { useTranslation } from '@/hooks/use-translation'
import type { AirQualityData, AQILevel } from '@/types'
import { Wind, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

interface AQIDisplayProps {
  data: AirQualityData
}

export function AQIDisplay({ data }: AQIDisplayProps) {
  const { aqi, level, mainPollutant } = data
  const { t, lang } = useTranslation()

  const getStatusIcon = () => {
    if (level === 'good') return <CheckCircle className="w-6 h-6" />
    if (level === 'moderate') return <Wind className="w-6 h-6" />
    if (level === 'hazardous' || level === 'very-unhealthy') return <XCircle className="w-6 h-6" />
    return <AlertTriangle className="w-6 h-6" />
  }

  // Map level to translation key
  const levelKeyMap: Record<AQILevel, any> = {
    'good': 'good',
    'moderate': 'moderate',
    'unhealthy-sensitive': 'unhealthy_sensitive',
    'unhealthy': 'unhealthy',
    'very-unhealthy': 'very_unhealthy',
    'hazardous': 'hazardous',
  }

  return (
    <Card className="overflow-hidden border-0 shadow-lg">
      <div className={`${getAQIColor(level)} p-6 text-white`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/80 text-sm font-medium mb-1">{t('air_quality')}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-bold">{aqi}</span>
              <span className="text-xl font-medium">AQI</span>
            </div>
          </div>
          <div className="p-3 rounded-full bg-white/20">
            {getStatusIcon()}
          </div>
        </div>
        
        <div className="mt-4">
          <p className="text-xl font-semibold">{t(levelKeyMap[level])}</p>
          <p className="text-white/80 text-sm mt-1">{t('main_pollutant')}: {mainPollutant}</p>
        </div>
      </div>

      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {getAQIDescription(level, lang)}
        </p>
      </CardContent>
    </Card>
  )
}
