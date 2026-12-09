import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type StatTone = 'emerald' | 'rose' | 'amber' | 'sky' | 'violet' | 'slate'

interface StatCardProps {
  label: string
  value: string
  icon: LucideIcon
  tone?: StatTone
  supporting?: ReactNode
  featured?: boolean
  className?: string
}

const TONE_STYLES: Record<StatTone, string> = {
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-300',
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'emerald',
  supporting,
  featured = false,
  className,
}: StatCardProps) {
  if (featured) {
    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl border border-forest-700/60 bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 p-5 text-white shadow-card',
          className,
        )}
      >
        <div className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-emerald-300/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-sky-500/10 blur-2xl" />
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[13px] font-medium text-slate-300">{label}</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/15">
              <Icon size={17} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-[22px] font-bold tracking-tight text-white sm:text-2xl">
            {value}
          </p>
          {supporting ? (
            <div className="mt-2.5 text-xs leading-relaxed text-slate-300">{supporting}</div>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            TONE_STYLES[tone],
          )}
        >
          <Icon size={17} strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-[22px] font-bold tracking-tight text-content sm:text-2xl">
        {value}
      </p>
      {supporting ? (
        <div className="mt-2.5 text-xs leading-relaxed text-muted">{supporting}</div>
      ) : null}
    </div>
  )
}
