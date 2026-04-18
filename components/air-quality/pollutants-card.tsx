'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTranslation } from '@/hooks/use-translation'
import type { Pollutant } from '@/types'

interface PollutantsCardProps {
  pollutants: Pollutant[]
}

export function PollutantsCard({ pollutants }: PollutantsCardProps) {
  const { t } = useTranslation()

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">{t('pollutants')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {pollutants.map((pollutant, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <span className="text-xs font-bold text-secondary-foreground">
                    {pollutant.name.substring(0, 3)}
                  </span>
                </div>
                <span className="font-medium text-foreground">{pollutant.name}</span>
              </div>
              <div className="text-right">
                <span className="font-semibold text-foreground">{pollutant.value}</span>
                <span className="text-muted-foreground text-sm ml-1">{pollutant.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
