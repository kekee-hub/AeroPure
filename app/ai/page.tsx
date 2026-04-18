'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { BottomNav } from '@/components/navigation/bottom-nav'
import { ThemeToggle } from '@/components/theme-toggle'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useTranslation } from '@/hooks/use-translation'
import { analyzeTravelSafety, getConversationalResponse, type AIAnalysis } from '@/lib/ai-assistant'
import { generateMockAirQuality, generateMockWeather } from '@/lib/air-quality'
import { generateDynamicRoutes } from '@/lib/routes'
import type { Route, WeatherData, AirQualityData } from '@/types'
import { 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  XCircle, 
  Send,
  BrainCircuit,
  MessageCircle,
  ArrowRight,
  Bot
} from 'lucide-react'

export default function AIPage() {
  const router = useRouter()
  const { user, profile, isLoading: authLoading } = useAuth()
  const { t, lang } = useTranslation()
  
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(true)
  
  const [chatInput, setChatInput] = useState('')
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([])
  const chatEndRef = useRef<HTMLDivElement>(null)

  const runFullAnalysis = useCallback(async () => {
    setIsAnalyzing(true)
    const mockWeather = generateMockWeather()
    const mockAQ = generateMockAirQuality("Current Location")
    const sampleRoutes = generateDynamicRoutes(
      "Current Location", "Local Destination",
      { lat: -1.9403, lng: 30.0618 }, { lat: -1.9650, lng: 30.1300 }
    )
    const result = analyzeTravelSafety(sampleRoutes, profile, mockWeather, lang)
    setWeather(mockWeather)
    setAirQuality(mockAQ)
    setAnalysis(result)
    setTimeout(() => setIsAnalyzing(false), 1000)
  }, [profile, lang])

  useEffect(() => {
    if (!authLoading && !user) router.push('/login')
    if (!authLoading && user) runFullAnalysis()
  }, [user, authLoading, router, runFullAnalysis])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || !analysis) return

    const userMsg = chatInput.trim()
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setChatInput('')

    // Generate smart response
    setTimeout(() => {
      const response = getConversationalResponse(userMsg, analysis, weather, airQuality, lang)
      setMessages(prev => [...prev, { role: 'ai', content: response }])
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 600)
  }

  if (authLoading || isAnalyzing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <BrainCircuit className="w-12 h-12 text-primary animate-bounce mb-4" />
        <h2 className="text-xl font-bold">AI is thinking...</h2>
        <p className="text-sm text-muted-foreground">Reading current air and weather data.</p>
      </div>
    )
  }

  const status = analysis?.status === 'safe' 
    ? { color: 'text-green-600', bg: 'bg-green-50', icon: ShieldCheck, label: 'SAFE CHOICE' }
    : analysis?.status === 'caution'
    ? { color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertTriangle, label: 'BE CAREFUL' }
    : { color: 'text-red-600', bg: 'bg-red-50', icon: XCircle, label: 'AVOID TRAVEL' }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
      <header className="sticky top-0 z-40 bg-card border-b border-border py-4 px-6">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-primary/10">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-black leading-none">Smart Travel Advisor</h1>
              <p className="text-sm uppercase font-bold opacity-50 tracking-widest">AI Power Active</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* PREFERABLE CHOICE (PROACTIVE) */}
        <div className="space-y-3">
          <p className="text-xs font-black uppercase tracking-widest text-primary text-center">Your Safest Choice Today</p>
          <Card className={`border-2 shadow-xl ${status.bg} border-current/10 rounded-2xl`}>
            <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
              <status.icon className={`w-16 h-16 ${status.color}`} />
              <h2 className={`text-2xl font-black leading-tight ${status.color}`}>{status.label}</h2>
              <p className="font-bold text-slate-800 dark:text-slate-200 text-base">
                {analysis?.recommendation}
              </p>
              <div className="w-full h-px bg-current/10" />
              <div className="flex gap-2 flex-wrap justify-center">
                {analysis?.actions.map((act, i) => (
                  <Badge key={i} variant="secondary" className="bg-white/50 border-current/20 text-sm font-bold py-1 px-3">
                    {act}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* INTERACTIVE ASKING (CHAT) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <MessageCircle className="w-5 h-5 text-primary" />
            <p className="text-sm font-black uppercase tracking-tighter opacity-70">Tell me where you want to go</p>
          </div>

          <div className="space-y-3 min-h-[50px]">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in zoom-in duration-300`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-base font-bold shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-none' 
                    : 'bg-white dark:bg-slate-900 border border-slate-200 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="relative mt-4">
            <Input 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a question..."
              className="h-12 pl-5 pr-14 rounded-2xl border-2 border-primary/20 bg-white dark:bg-slate-900 shadow-lg focus-visible:ring-primary font-bold"
            />
            <Button 
              type="submit" 
              size="icon" 
              className="absolute right-2 top-2 h-10 w-10 rounded-xl shadow-md"
              disabled={!chatInput.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>

        <Button 
          variant="outline"
          className="w-full h-12 text-base font-black border-2 hover:bg-slate-100 rounded-2xl" 
          onClick={() => router.push('/routes')}
        >
          VIEW MAP PATHS
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </main>

      <BottomNav />
    </div>
  )
}
