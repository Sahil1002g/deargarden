import * as React from 'react'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent'
type Size = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-forest text-white hover:bg-forest-dark shadow-xs',
  secondary: 'bg-sage-soft text-forest hover:bg-sage-muted',
  accent: 'bg-sun text-charcoal hover:brightness-95',
  outline:
    'border border-charcoal/15 bg-white text-charcoal hover:bg-cream-dark/70 hover:border-charcoal/25',
  ghost: 'bg-transparent text-charcoal-muted hover:bg-sage-soft/70 hover:text-charcoal',
  danger: 'bg-terracotta-soft text-terracotta hover:bg-terracotta hover:text-white',
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-xs font-semibold rounded-xl gap-1.5',
  md: 'h-10.5 px-4.5 text-sm font-semibold rounded-xl gap-2',
  lg: 'h-12 px-6 text-sm font-semibold rounded-2xl gap-2',
  icon: 'h-10 w-10 rounded-xl justify-center',
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'
