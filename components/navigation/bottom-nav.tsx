'use client'

import Link from 'next/navigation'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Navigation, User, Sparkles, BrainCircuit } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useTranslation()

  const navItems = [
    { label: t('home'), icon: Home, href: '/dashboard' },
    { label: t('routes'), icon: Navigation, href: '/routes' },
    { label: 'AI Hub', icon: BrainCircuit, href: '/ai' },
    { label: t('profile'), icon: User, href: '/profile' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border pb-safe">
      <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-between">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`flex flex-col items-center gap-1 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-primary/10 scale-110' : ''}`}>
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : ''}`} />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
