'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MapPin, RefreshCw, Search, Loader2 } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'

interface LocationHeaderProps {
  locationName: string
  onRefresh: () => void
  onSearch: (location: string) => void
  isRefreshing: boolean
  lastUpdated?: Date | null
}

export function LocationHeader({ locationName, onRefresh, onSearch, isRefreshing, lastUpdated }: LocationHeaderProps) {
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { t } = useTranslation()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim())
      setSearchQuery('')
      setShowSearch(false)
    }
  }

  const formatLastUpdated = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return t('just_now')
    if (diffMins === 1) return `1 ${t('mins_ago')}`
    if (diffMins < 60) return `${diffMins} ${t('mins_ago')}`
    
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours === 1) return `1 ${t('hours_ago')}`
    return `${diffHours} ${t('hours_ago')}`
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          <div>
            <h2 className="font-semibold text-foreground text-lg">{locationName}</h2>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground">
                {t('updated')} {formatLastUpdated(lastUpdated)}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSearch(!showSearch)}
            className="h-9 w-9"
          >
            <Search className="w-4 h-4" />
            <span className="sr-only">{t('search_placeholder')}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="h-9 w-9"
          >
            {isRefreshing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span className="sr-only">{t('refresh')}</span>
          </Button>
        </div>
      </div>

      {showSearch && (
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            placeholder={t('search_placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10"
          />
          <Button type="submit" size="sm" className="h-10 px-4">
            {t('search')}
          </Button>
        </form>
      )}
    </div>
  )
}
