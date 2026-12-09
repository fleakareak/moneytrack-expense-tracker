import { Loader2, type LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'danger-ghost'
  | 'navy'

type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  iconRight?: LucideIcon
  loading?: boolean
  children?: ReactNode
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-emerald-300 text-emerald-900 shadow-sm shadow-emerald-300/30 hover:bg-emerald-200 active:bg-emerald-400 focus-visible:outline-emerald-500',
  secondary:
    'border border-line-strong bg-surface text-content shadow-xs hover:bg-surface-muted active:bg-surface-hover focus-visible:outline-slate-400',
  ghost:
    'text-muted hover:bg-surface-muted hover:text-content focus-visible:outline-slate-400',
  danger:
    'bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700 active:bg-rose-800 focus-visible:outline-rose-600',
  'danger-ghost':
    'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 focus-visible:outline-rose-500',
  navy: 'bg-forest-900 text-white hover:bg-forest-800 focus-visible:outline-forest-700 dark:bg-white dark:text-forest-900 dark:hover:bg-slate-200',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 rounded-lg px-3 text-[13px]',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
}

const ICON_SIZES: Record<ButtonSize, number> = {
  sm: 15,
  md: 16,
  lg: 17,
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 size={ICON_SIZES[size]} className="animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={ICON_SIZES[size]} aria-hidden="true" />
      ) : null}
      {children}
      {IconRight && !loading ? (
        <IconRight size={ICON_SIZES[size]} aria-hidden="true" />
      ) : null}
    </button>
  )
}
