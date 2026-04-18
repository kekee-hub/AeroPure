'use client'

import { useCallback } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { translations, type TranslationKey } from '@/lib/translations'
import type { Language } from '@/types'

export function useTranslation() {
  const { profile } = useAuth()
  const lang: Language = profile?.language || 'en'

  const t = useCallback((key: TranslationKey): string => {
    return translations[lang][key] || translations['en'][key] || key
  }, [lang])

  return { t, lang }
}
