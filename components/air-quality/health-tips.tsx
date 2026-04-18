'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTranslation } from '@/hooks/use-translation'
import type { HealthTip } from '@/types'
import { Activity, AlertCircle, Shield, Droplet, Home, Wind, Heart, Pill, Info } from 'lucide-react'

interface HealthTipsProps {
  tips: HealthTip[]
}

export function HealthTips({ tips }: HealthTipsProps) {
  const { t } = useTranslation()

  const getIcon = (iconName: string) => {
    const iconClass = "w-5 h-5"
    switch (iconName) {
      case 'activity':
        return <Activity className={iconClass} />
      case 'alert-circle':
        return <AlertCircle className={iconClass} />
      case 'shield':
        return <Shield className={iconClass} />
      case 'droplet':
        return <Droplet className={iconClass} />
      case 'home':
        return <Home className={iconClass} />
      case 'wind':
        return <Wind className={iconClass} />
      case 'heart':
        return <Heart className={iconClass} />
      case 'pill':
        return <Pill className={iconClass} />
      default:
        return <Info className={iconClass} />
    }
  }

  const getPriorityColor = (priority: HealthTip['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive/10 text-destructive border-destructive/20'
      case 'medium':
        return 'bg-aqi-moderate/10 text-aqi-moderate border-aqi-moderate/20'
      default:
        return 'bg-primary/10 text-primary border-primary/20'
    }
  }

  if (tips.length === 0) {
    return null
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Heart className="w-5 h-5 text-primary" />
          {t('health_tips')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tips.map((tip) => (
            <div
              key={tip.id}
              className={`p-4 rounded-lg border ${getPriorityColor(tip.priority)}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getIcon(tip.icon)}</div>
                <div>
                  <h4 className="font-semibold text-foreground">{tip.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{tip.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
