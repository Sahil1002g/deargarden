import { Sprout } from 'lucide-react'
import { cn } from '@/utils/cn'

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-sun shadow-xs">
        <Sprout className="h-5 w-5" strokeWidth={2} />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-xl font-medium tracking-tight text-charcoal">
            DearGarden
          </span>
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest/75">
            Smart Plant Care
          </span>
        </div>
      )}
    </div>
  )
}
