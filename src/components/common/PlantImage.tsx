import { Leaf } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/utils/cn'

export function PlantImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  if (failed || !src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gradient-to-br from-sage-soft to-cream-dark text-forest/50',
          className,
        )}
      >
        <Leaf className="h-10 w-10" strokeWidth={1.5} />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
    />
  )
}
