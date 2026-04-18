'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import type { User, UserProfile, HealthCondition, Language } from '@/types'
import { Session } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  isLoading: boolean
  languages: { id: Language; name: string }[]
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void
  updateProfile: (profile: Partial<UserProfile>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const DEFAULT_HEALTH_CONDITIONS: HealthCondition[] = [
  { id: '1', name: 'Asthma', severity: 'moderate' },
  { id: '2', name: 'Allergies', severity: 'mild' },
  { id: '3', name: 'COPD', severity: 'severe' },
  { id: '4', name: 'Heart Disease', severity: 'severe' },
  { id: '5', name: 'Respiratory Issues', severity: 'moderate' },
]

const LANGUAGES: { id: Language; name: string }[] = [
  { id: 'en', name: 'English' }, { id: 'rw', name: 'Kinyarwanda' }, { id: 'fr', name: 'Français' },
  { id: 'es', name: 'Español' }, { id: 'zh', name: '中文' }, { id: 'ar', name: 'العربية' },
  { id: 'pt', name: 'Português' }, { id: 'bn', name: 'বাংলা' }, { id: 'ru', name: 'Русский' },
  { id: 'ja', name: '日本語' }, { id: 'hi', name: 'हिन्दी' },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const isDemoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project')

  useEffect(() => {
    if (isDemoMode) {
      const savedUser = localStorage.getItem('demo_user')
      if (savedUser) {
        const u = JSON.parse(savedUser)
        setUser(u)
        setProfile({
          id: u.id, userId: u.id, fullName: u.name, healthConditions: [],
          notificationsEnabled: true, language: 'en'
        })
      }
      setIsLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => handleSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => handleSession(session))
    return () => subscription.unsubscribe()
  }, [isDemoMode])

  const handleSession = (session: Session | null) => {
    if (session?.user) {
      const u = {
        id: session.user.id,
        email: session.user.email!,
        name: session.user.user_metadata.full_name || session.user.email!.split('@')[0],
        createdAt: new Date(session.user.created_at),
      }
      setUser(u)
      setProfile({
        id: u.id, userId: u.id, fullName: u.name, healthConditions: [],
        notificationsEnabled: true, language: 'en'
      })
    } else {
      setUser(null)
      setProfile(null)
    }
    setIsLoading(false)
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    if (isDemoMode) {
      const demoUser = { id: 'demo-123', email, name: email.split('@')[0], createdAt: new Date() }
      setUser(demoUser)
      setProfile({
        id: 'demo-123', userId: 'demo-123', fullName: demoUser.name,
        healthConditions: [], notificationsEnabled: true, language: 'en'
      })
      localStorage.setItem('demo_user', JSON.stringify(demoUser))
      return true
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return !error
  }

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    if (isDemoMode) return login(email, password)
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } })
    return !error
  }

  const logout = async () => {
    if (isDemoMode) {
      setUser(null)
      setProfile(null)
      localStorage.removeItem('demo_user')
      return
    }
    await supabase.auth.signOut()
  }

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (profile) setProfile({ ...profile, ...updates })
  }

  return (
    <AuthContext.Provider value={{ user, profile, isLoading, languages: LANGUAGES, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

export { DEFAULT_HEALTH_CONDITIONS, LANGUAGES }
