'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTranslation } from '@/hooks/use-translation'
import type { WeatherData } from '@/types'
import { Sun, Cloud, CloudSun, CloudRain, Wind, Thermometer, Droplets } from 'lucide-react'

interface WeatherCardProps {
  data: WeatherData
}

export function WeatherCard({ data }: WeatherCardProps) {
  const { temperature, humidity, windSpeed, condition, icon } = data
  const { t } = useTranslation()

  const getWeatherIcon = () => {
    const iconClass = "w-10 h-10 text-primary"
    switch (icon) {
      case 'sun':
        return <Sun className={iconClass} />
      case 'cloud-sun':
        return <CloudSun className={iconClass} />
      case 'cloud':
        return <Cloud className={iconClass} />
      case 'cloud-rain':
        return <CloudRain className={iconClass} />
      case 'wind':
        return <Wind className={iconClass} />
      default:
        return <Sun className={iconClass} />
    }
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">{t('weather_conditions')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mb-4">
          {getWeatherIcon()}
          <div>
            <p className="text-3xl font-bold text-foreground">{temperature}°C</p>
            <p className="text-muted-foreground">{condition}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">{t('humidity')}</p>
              <p className="font-semibold text-foreground">{humidity}%</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">{t('wind')}</p>
              <p className="font-semibold text-foreground">{windSpeed} km/h</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
