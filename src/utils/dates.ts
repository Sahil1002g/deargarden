import {
  differenceInCalendarDays,
  format,
  isPast,
  isToday,
  isTomorrow,
  parseISO,
} from 'date-fns'

export function toISODate(date: Date = new Date()): string {
  return date.toISOString()
}

export function formatShortDate(iso: string): string {
  try {
    return format(parseISO(iso), 'MMM d')
  } catch {
    return iso
  }
}

export function formatFullDate(iso: string): string {
  try {
    return format(parseISO(iso), 'MMM d, yyyy')
  } catch {
    return iso
  }
}

export function formatRelativeDay(iso: string): string {
  try {
    const d = parseISO(iso)
    if (isToday(d)) return 'Today'
    if (isTomorrow(d)) return 'Tomorrow'
    const diff = differenceInCalendarDays(d, new Date())
    if (diff < 0) return `${Math.abs(diff)}d overdue`
    if (diff <= 7) return `In ${diff}d`
    return format(d, 'MMM d')
  } catch {
    return iso
  }
}

export function isOverdue(iso: string): boolean {
  try {
    const d = parseISO(iso)
    return isPast(d) && !isToday(d)
  } catch {
    return false
  }
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
