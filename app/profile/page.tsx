'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, DEFAULT_HEALTH_CONDITIONS } from '@/contexts/auth-context'
import { BottomNav } from '@/components/navigation/bottom-nav'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useTranslation } from '@/hooks/use-translation'
import type { HealthCondition, Language } from '@/types'
import { 
  Wind, 
  User, 
  MapPin, 
  Home, 
  Briefcase, 
  Phone, 
  Bell, 
  Heart,
  LogOut,
  Save,
  Loader2,
  ChevronRight,
  AlertCircle,
  Languages
} from 'lucide-react'

export default function ProfilePage() {
  const router = useRouter()
  const { user, profile, updateProfile, languages, logout, isLoading: authLoading } = useAuth()
  const { t } = useTranslation()
  
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [currentLocation, setCurrentLocation] = useState('')
  const [homeAddress, setHomeAddress] = useState('')
  const [workAddress, setWorkAddress] = useState('')
  const [emergencyContact, setEmergencyContact] = useState('')
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('en')
  const [selectedConditions, setSelectedConditions] = useState<HealthCondition[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }

    if (profile) {
      setFullName(profile.fullName || '')
      setPhone(profile.phone || '')
      setCurrentLocation(profile.currentLocation || '')
      setHomeAddress(profile.homeAddress || '')
      setWorkAddress(profile.workAddress || '')
      setEmergencyContact(profile.emergencyContact || '')
      setNotificationsEnabled(profile.notificationsEnabled ?? true)
      setSelectedLanguage(profile.language || 'en')
      setSelectedConditions(profile.healthConditions || [])
    }
  }, [user, profile, authLoading, router])

  const toggleCondition = (condition: HealthCondition) => {
    setSelectedConditions(prev => {
      const exists = prev.find(c => c.id === condition.id)
      if (exists) {
        return prev.filter(c => c.id !== condition.id)
      }
      return [...prev, condition]
    })
  }

  const handleSave = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))
    
    updateProfile({
      fullName,
      phone,
      currentLocation,
      homeAddress,
      workAddress,
      emergencyContact,
      notificationsEnabled,
      language: selectedLanguage,
      healthConditions: selectedConditions,
    })
    
    setIsSaving(false)
    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Wind className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-xl">{t('profile')}</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={handleLogout} className="h-12 w-12">
              <LogOut className="w-4 h-4" />
              <span className="sr-only">{t('log_out')}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Profile Avatar Section */}
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <User className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">{fullName || user.name}</h1>
          <p className="text-base text-muted-foreground">{user.email}</p>
        </div>

        {/* Personal Information */}
        <Card className="border-0 shadow-lg rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-2xl font-semibold flex items-center gap-2">
              <User className="w-6 h-6 text-primary" />
              {t('personal_info')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-base font-medium text-foreground">{t('full_name')}</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t('full_name')}
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <label className="text-base font-medium text-foreground">{t('phone_number')}</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="pl-10 h-12"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-base font-medium text-foreground">{t('emergency_contact')}</label>
              <div className="relative">
                <AlertCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder={t('emergency_contact')}
                  className="pl-10 h-12"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Language Settings */}
        <Card className="border-0 shadow-lg rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-2xl font-semibold flex items-center gap-2">
              <Languages className="w-6 h-6 text-primary" />
              {t('language_settings')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <label className="text-base font-medium text-foreground">{t('app_language')}</label>
              <Select 
                value={selectedLanguage} 
                onValueChange={(val: Language) => {
                  setSelectedLanguage(val)
                  updateProfile({ language: val })
                }}
              >
                <SelectTrigger className="w-full h-12 bg-background">
                  <SelectValue placeholder={t('app_language')} />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (lang && lang.id && (
                    <SelectItem key={lang.id} value={lang.id}>
                      {lang.name}
                    </SelectItem>
                  )))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Location Settings */}
        <Card className="border-0 shadow-lg rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-2xl font-semibold flex items-center gap-2">
              <MapPin className="w-6 h-6 text-primary" />
              {t('location_settings')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-base font-medium text-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {t('current_location')}
              </label>
              <Input
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
                placeholder={t('current_location')}
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <label className="text-base font-medium text-foreground flex items-center gap-2">
                <Home className="w-4 h-4" />
                {t('home_address')}
              </label>
              <Input
                value={homeAddress}
                onChange={(e) => setHomeAddress(e.target.value)}
                placeholder={t('home_address')}
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <label className="text-base font-medium text-foreground flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                {t('work_address')}
              </label>
              <Input
                value={workAddress}
                onChange={(e) => setWorkAddress(e.target.value)}
                placeholder={t('work_address')}
                className="h-12"
              />
            </div>
          </CardContent>
        </Card>

        {/* Health Conditions */}
        <Card className="border-0 shadow-lg rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-2xl font-semibold flex items-center gap-2">
              <Heart className="w-6 h-6 text-primary" />
              {t('health_conditions')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_HEALTH_CONDITIONS.map((condition) => {
                const isSelected = selectedConditions.some(c => c.id === condition.id)
                return (
                  <Badge
                    key={condition.id}
                    variant={isSelected ? "default" : "secondary"}
                    className={`cursor-pointer transition-colors py-2 px-3 text-base ${
                      isSelected 
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                        : 'hover:bg-secondary/80'
                    }`}
                    onClick={() => toggleCondition(condition)}
                  >
                    {condition.name}
                  </Badge>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="border-0 shadow-lg rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-2xl font-semibold flex items-center gap-2">
              <Bell className="w-6 h-6 text-primary" />
              {t('notifications')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground text-base">{t('notifications')}</p>
              </div>
              <Switch
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button
          className="w-full h-12 text-base font-medium rounded-2xl"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              {t('saving')}
            </>
          ) : saveSuccess ? (
            <>
              <Save className="w-5 h-5 mr-2" />
              {t('saved_success')}
            </>
          ) : (
            <>
              <Save className="w-5 h-5 mr-2" />
              {t('save_changes')}
            </>
          )}
        </Button>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
