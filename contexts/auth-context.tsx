'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User, UserProfile, HealthCondition, Language } from '@/types'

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
  { id: 'en', name: 'English' },
  { id: 'rw', name: 'Kinyarwanda' },
  { id: 'fr', name: 'Français' },
  { id: 'es', name: 'Español' },
  { id: 'zh', name: '中文' },
  { id: 'ar', name: 'العربية' },
  { id: 'pt', name: 'Português' },
  { id: 'bn', name: 'বাংলা' },
  { id: 'ru', name: 'Русский' },
  { id: 'ja', name: '日本語' },
  { id: 'hi', name: 'हिन्दी' },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('airguard_user')
    const storedProfile = localStorage.getItem('airguard_profile')
    
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    if (storedProfile) {
      setProfile(JSON.parse(storedProfile))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    if (email && password.length >= 6) {
      const newUser: User = {
        id: crypto.randomUUID(),
        email,
        name: email.split('@')[0],
        createdAt: new Date(),
      }
      const existingProfile = localStorage.getItem('airguard_profile')
      const newProfile: UserProfile = existingProfile 
        ? JSON.parse(existingProfile)
        : {
            id: crypto.randomUUID(),
            userId: newUser.id,
            fullName: newUser.name,
            healthConditions: [],
            notificationsEnabled: true,
            language: 'en',
          }
      setUser(newUser)
      setProfile(newProfile)
      localStorage.setItem('airguard_user', JSON.stringify(newUser))
      localStorage.setItem('airguard_profile', JSON.stringify(newProfile))
      return true
    }
    return false
  }

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    if (email && password.length >= 6 && name) {
      const newUser: User = {
        id: crypto.randomUUID(),
        email,
        name,
        createdAt: new Date(),
      }
      const newProfile: UserProfile = {
        id: crypto.randomUUID(),
        userId: newUser.id,
        fullName: name,
        healthConditions: [],
        notificationsEnabled: true,
        language: 'en',
      }
      setUser(newUser)
      setProfile(newProfile)
      localStorage.setItem('airguard_user', JSON.stringify(newUser))
      localStorage.setItem('airguard_profile', JSON.stringify(newProfile))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    setProfile(null)
    localStorage.removeItem('airguard_user')
    localStorage.removeItem('airguard_profile')
  }

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (profile) {
      const updatedProfile = { ...profile, ...updates }
      setProfile(updatedProfile)
      localStorage.setItem('airguard_profile', JSON.stringify(updatedProfile))
    }
  }

  return (
    <AuthContext.Provider value={{ user, profile, isLoading, languages: LANGUAGES, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export { DEFAULT_HEALTH_CONDITIONS, LANGUAGES }
