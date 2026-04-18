'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useTranslation } from '@/hooks/use-translation'
import { Wind, Shield, MapPin, Heart, ArrowRight, Loader2 } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const { t } = useTranslation()

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard')
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const features = [
    {
      icon: Wind,
      title: t('feat_aqi_title'),
      description: t('feat_aqi_desc'),
    },
    {
      icon: Shield,
      title: t('feat_alerts_title'),
      description: t('feat_alerts_desc'),
    },
    {
      icon: MapPin,
      title: t('feat_routes_title'),
      description: t('feat_routes_desc'),
    },
    {
      icon: Heart,
      title: t('feat_health_title'),
      description: t('feat_health_desc'),
    },
  ]

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="max-w-md mx-auto px-4 pt-12 pb-8 relative">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
              <Wind className="w-8 h-8 text-primary-foreground" />
            </div>
            <span className="text-3xl font-bold text-foreground">AeroPure</span>
          </div>

          {/* Hero Text */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">
              {t('hero_title')}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed text-pretty">
              {t('hero_desc')}
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3 mb-12">
            <Link href="/signup" className="w-full">
              <Button className="w-full h-14 text-lg font-semibold">
                {t('get_started')}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/login" className="w-full">
              <Button variant="outline" className="w-full h-14 text-lg font-semibold">
                {t('sign_in')}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-md mx-auto px-4 pb-12">
        <h2 className="text-xl font-bold text-foreground text-center mb-6">
          {t('features_title')}
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* AQI Scale Preview */}
      <div className="max-w-md mx-auto px-4 pb-12">
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardContent className="p-0">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-foreground">{t('aqi_scale_title')}</h3>
              <p className="text-sm text-muted-foreground">{t('aqi_scale_desc')}</p>
            </div>
            <div className="divide-y divide-border">
              {[
                { range: '0-50', label: t('good'), color: 'bg-aqi-good', textColor: 'text-white' },
                { range: '51-100', label: t('moderate'), color: 'bg-aqi-moderate', textColor: 'text-foreground' },
                { range: '101-150', label: t('unhealthy_sensitive'), color: 'bg-aqi-unhealthy-sensitive', textColor: 'text-white' },
                { range: '151-200', label: t('unhealthy'), color: 'bg-aqi-unhealthy', textColor: 'text-white' },
                { range: '201-300', label: t('very_unhealthy'), color: 'bg-aqi-very-unhealthy', textColor: 'text-white' },
                { range: '300+', label: t('hazardous'), color: 'bg-aqi-hazardous', textColor: 'text-white' },
              ].map((level, index) => (
                <div key={index} className="flex items-center gap-3 p-3">
                  <div className={`w-12 h-8 rounded ${level.color} flex items-center justify-center`}>
                    <span className={`text-xs font-bold ${level.textColor}`}>{level.range}</span>
                  </div>
                  <span className="text-sm font-medium text-foreground">{level.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom CTA */}
      <div className="max-w-md mx-auto px-4 pb-12">
        <div className="text-center p-6 rounded-2xl bg-primary/5 border border-primary/10">
          <h3 className="font-bold text-foreground mb-2">{t('bottom_cta_title')}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {t('bottom_cta_desc')}
          </p>
          <Link href="/signup">
            <Button className="h-12 px-8">
              {t('create_account')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Wind className="w-5 h-5 text-primary" />
            <span className="font-semibold text-foreground">AeroPure</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {t('footer_desc')}
          </p>
        </div>
      </footer>
    </main>
  )
}
