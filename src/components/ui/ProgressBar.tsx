import type { BudgetStatus } from '@/types'
import { cn } from '@/lib/cn'

interface ProgressBarProps {
  value: number
  status?: BudgetStatus | 'neutral'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  label?: string
  /** Renders the over-budget overflow in red beyond a full bar. */
  showOverflow?: boolean
}

const BAR_COLORS: Record<BudgetStatus | 'neutral', string> = {
  'on-track': 'bg-emerald-500 dark:bg-emerald-300',
  warning: 'bg-amber-500 dark:bg-amber-400',
  over: 'bg-rose-500 dark:bg-rose-400',
  neutral: 'bg-slate-400 dark:bg-slate-500',
}

const TRACK_SIZES = {
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-2.5',
}

export function ProgressBar({
  value,
  status = 'neutral',
  size = 'md',
  className,
  label,
  showOverflow = false,
}: ProgressBarProps) {
  const safeValue = Number.isFinite(value) ? Math.max(0, value) : 0
  const width = Math.min(safeValue, 100)

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(safeValue)}
      aria-label={label ?? 'Budget usage'}
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800',
        TRACK_SIZES[size],
        className,
      )}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-500 ease-out',
          status === 'over' && showOverflow
            ? 'bg-gradient-to-r from-rose-500 to-rose-400 dark:from-rose-400 dark:to-rose-300'
            : BAR_COLORS[status],
        )}
        style={{ width: `${width}%` }}
      />
      {status === 'over' && showOverflow ? (
        <span className="absolute inset-y-0 right-0 w-1.5 animate-pulse rounded-r-full bg-rose-300" />
      ) : null}
    </div>
  )
}
