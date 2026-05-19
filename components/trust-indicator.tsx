'use client'

import { CheckCircle2, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TrustIndicatorProps {
  className?: string
}

export function TrustIndicator({ className }: TrustIndicatorProps) {
  return (
    <div className={cn('fixed bottom-6 right-6 z-50', className)}>
      <div className="relative">
        {/* Glow effect */}
        <div className="absolute inset-0 animate-pulse rounded-full bg-ds-safe/30 blur-xl" />
        
        {/* Main indicator */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-ds-safe/50 bg-background shadow-lg shadow-ds-safe/20">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ds-safe/20">
            <CheckCircle2 className="h-6 w-6 text-ds-safe" />
          </div>
        </div>
        
        {/* Label */}
        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-semibold uppercase tracking-wider text-ds-safe">
          Seguro
        </span>
      </div>
    </div>
  )
}

interface TrustScoreBadgeProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export function TrustScoreBadge({ score, size = 'md', showLabel = true }: TrustScoreBadgeProps) {
  const getRiskColor = (score: number) => {
    if (score >= 70) return 'text-ds-safe border-ds-safe/50 bg-ds-safe/10'
    if (score >= 40) return 'text-ds-attention border-ds-attention/50 bg-ds-attention/10'
    return 'text-ds-danger border-ds-danger/50 bg-ds-danger/10'
  }

  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-12 w-12 text-sm',
    lg: 'h-16 w-16 text-lg',
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          'flex items-center justify-center rounded-full border-2 font-bold',
          getRiskColor(score),
          sizeClasses[size]
        )}
      >
        {score}
      </div>
      {showLabel && (
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Trust</span>
      )}
    </div>
  )
}

interface RiskBadgeProps {
  level: 'safe' | 'attention' | 'dangerous'
  size?: 'sm' | 'md'
}

export function RiskBadge({ level, size = 'sm' }: RiskBadgeProps) {
  const config = {
    safe: {
      label: 'Seguro',
      className: 'bg-ds-safe/20 text-ds-safe border-ds-safe/30',
    },
    attention: {
      label: 'Atenção',
      className: 'bg-ds-attention/20 text-ds-attention border-ds-attention/30',
    },
    dangerous: {
      label: 'Perigoso',
      className: 'bg-ds-danger/20 text-ds-danger border-ds-danger/30',
    },
  }

  const { label, className } = config[level]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        className
      )}
    >
      {level === 'safe' && <Shield className="h-3 w-3" />}
      {label}
    </span>
  )
}
