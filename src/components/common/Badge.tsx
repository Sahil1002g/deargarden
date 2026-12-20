import type { ReactNode } from 'react'
import type { HealthStatus, SunlightLevel, TaskType } from '@/types'
import { cn } from '@/utils/cn'

export function Badge({
  children,
  className,
  tone = 'neutral',
}: {
  children: ReactNode
  className?: string
  tone?: 'neutral' | 'green' | 'amber' | 'red' | 'blue' | 'forest'
}) {
  const tones = {
    neutral: 'bg-cream-dark text-charcoal-muted',
    green: 'bg-sage-soft text-forest',
    forest: 'bg-forest text-white',
    amber: 'bg-sun-soft text-[#7d5b12]',
    red: 'bg-terracotta-soft text-terracotta',
    blue: 'bg-water-soft text-water',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function HealthBadge({ status }: { status: HealthStatus }) {
  const config: Record<HealthStatus, { label: string; tone: 'green' | 'amber' | 'red'; dot: string }> = {
    thriving: { label: 'Thriving', tone: 'green', dot: 'bg-forest' },
    good: { label: 'Good', tone: 'green', dot: 'bg-sage' },
    attention: { label: 'Needs attention', tone: 'amber', dot: 'bg-[#c99626]' },
    critical: { label: 'Critical', tone: 'red', dot: 'bg-terracotta' },
  }
  const c = config[status]
  return (
    <Badge tone={c.tone}>
      <span className={cn('h-1.5 w-1.5 rounded-full', c.dot)} />
      {c.label}
    </Badge>
  )
}

export function sunlightLabel(level: SunlightLevel): string {
  const map: Record<SunlightLevel, string> = {
    low: 'Low light',
    medium: 'Medium light',
    'bright-indirect': 'Bright indirect',
    direct: 'Full sun',
  }
  return map[level]
}

export function taskTypeMeta(type: TaskType): {
  label: string
  tone: 'blue' | 'amber' | 'green' | 'neutral' | 'red'
} {
  const map: Record<TaskType, { label: string; tone: 'blue' | 'amber' | 'green' | 'neutral' | 'red' }> = {
    watering: { label: 'Watering', tone: 'blue' },
    fertilizing: { label: 'Fertilizing', tone: 'amber' },
    pruning: { label: 'Pruning', tone: 'green' },
    repotting: { label: 'Repotting', tone: 'red' },
    cleaning: { label: 'Cleaning leaves', tone: 'neutral' },
    maintenance: { label: 'Maintenance', tone: 'neutral' },
  }
  return map[type]
}
