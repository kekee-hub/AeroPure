'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/hooks/use-translation'
import { analyzeTravelSafety, type AIAnalysis } from '@/lib/ai-assistant'
import type { Route, UserProfile, WeatherData } from '@/types'
import { 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  XCircle, 
  Info,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

interface AIHubProps {
  routes: Route[]
  profile: UserProfile | null
  weather: WeatherData | null
}

export function AIHub({ routes, profile, weather }: AIHubProps) {
  const { t, lang } = useTranslation()
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    if (routes.length > 0) {
      const result = analyzeTravelSafety(routes, profile, weather, lang)
      setAnalysis(result)
    }
  }, [routes, profile, weather, lang])

  if (!analysis) return null

  const getStatusColor = () => {
    switch (analysis.status) {
      case 'safe': return 'bg-green-500/10 border-green-500/20 text-green-700 dark:text-green-400'
      case 'caution': return 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400'
      case 'avoid': return 'bg-destructive/10 border-destructive/20 text-destructive'
    }
  }

  const getStatusIcon = () => {
    switch (analysis.status) {
      case 'safe': return <ShieldCheck className="w-5 h-5 text-green-600" />
      case 'caution': return <AlertTriangle className="w-5 h-5 text-amber-600" />
      case 'avoid': return <XCircle className="w-5 h-5 text-destructive" />
    }
  }

  return (
    <Card className={`border-2 shadow-xl overflow-hidden transition-all duration-300 ${getStatusColor()}`}>
      <CardContent className="p-0">
        <div className="p-4 flex items-center justify-between cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/20 animate-pulse">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Travel AI Assistant</p>
              <h3 className="text-lg font-bold leading-none">{analysis.guidance}</h3>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-current/30 font-bold uppercase text-[10px]">
              Active Analysis
            </Badge>
            {isExpanded ? <ChevronUp className="w-4 h-4 opacity-50" /> : <ChevronDown className="w-4 h-4 opacity-50" />}
          </div>
        </div>

        <div className={`px-4 pb-4 space-y-4 ${isExpanded ? 'block animate-in slide-in-from-top-2 duration-300' : 'hidden'}`}>
          <div className="p-3 rounded-lg bg-white/50 dark:bg-black/20 border border-current/10">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 mt-0.5 shrink-0 opacity-70" />
              <p className="text-sm font-medium leading-relaxed">
                {analysis.recommendation}
              </p>
            </div>
            <p className="mt-2 text-xs opacity-70 italic pl-6 border-l-2 border-primary/30">
              {analysis.reason}
            </p>
          </div>

          {analysis.actions.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">Required Actions</p>
              {analysis.actions.map((action, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-md bg-destructive/5 dark:bg-destructive/10 border border-destructive/20 text-xs font-semibold">
                  <ArrowRight className="w-3 h-3" />
                  {action}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
