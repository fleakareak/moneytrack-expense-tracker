import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { formatPercent } from '@/lib/format'
import { cn } from '@/lib/cn'

interface TrendBadgeProps {
  change: number | null
  /** Which direction is considered positive, e.g. expenses improving when they go down. */
  goodWhen?: 'up' | 'down'
  label?: string
  onDark?: boolean
  className?: string
}

export function TrendBadge({
  change,
  goodWhen = 'up',
  label,
  onDark = false,
  className,
}: TrendBadgeProps) {
  if (change === null) {
    return (
      <span className={cn('inline-flex items-center gap-1', className)}>
        <Minus size={12} aria-hidden="true" />
        {label ? `${label}: ` : ''}no prior data
      </span>
    )
  }

  const isFlat = Math.abs(change) < 0.05
  const isUp = change > 0
  const isGood = isFlat ? null : isUp === (goodWhen === 'up')
  const Icon = isFlat ? Minus : isUp ? TrendingUp : TrendingDown

  const style = isFlat
    ? onDark
      ? 'text-slate-300'
      : 'text-muted'
    : isGood
      ? onDark
        ? 'text-emerald-300'
        : 'text-emerald-600 dark:text-emerald-400'
      : onDark
        ? 'text-rose-300'
        : 'text-rose-600 dark:text-rose-400'

  return (
    <span
      className={cn('inline-flex flex-wrap items-center gap-1', style, className)}
      title={label ? `${label}` : undefined}
    >
      <Icon size={13} aria-hidden="true" />
      <span className="font-semibold">
        {isFlat ? '0%' : `${isUp ? '+' : '-'}${formatPercent(Math.abs(change), 1)}`}
      </span>
      {label ? <span className={onDark ? 'text-slate-400' : 'text-muted'}>{label}</span> : null}
    </span>
  )
}
