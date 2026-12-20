import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { useGardenStore } from '@/store/useGardenStore'
import { cn } from '@/utils/cn'

export function Toast() {
  const toast = useGardenStore((s) => s.toast)
  const clearToast = useGardenStore((s) => s.clearToast)

  if (!toast) return null

  const Icon =
    toast.tone === 'warn' ? TriangleAlert : toast.tone === 'info' ? Info : CheckCircle2

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-20 z-50 flex justify-center animate-fade-up">
      <div
        className={cn(
          'pointer-events-auto flex w-full items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-medium shadow-lg',
          toast.tone === 'warn'
            ? 'border-terracotta/25 bg-terracotta-soft text-terracotta'
            : toast.tone === 'info'
              ? 'border-charcoal/10 bg-white text-charcoal'
              : 'border-forest/15 bg-forest text-white',
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="flex-1 truncate">{toast.message}</span>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Dismiss notification"
          className="opacity-70 hover:opacity-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
