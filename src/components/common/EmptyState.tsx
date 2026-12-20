import { Sprout } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-soft text-forest">
        {icon ?? <Sprout className="h-7 w-7" />}
      </div>
      <h3 className="text-xl font-medium text-charcoal">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-charcoal-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
