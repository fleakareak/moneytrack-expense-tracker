import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone = 'green' | 'red' | 'amber' | 'blue' | 'slate' | 'violet' | 'sky' | 'pink'

interface BadgeProps {
  tone?: BadgeTone
  children: ReactNode
  dot?: boolean
  className?: string
}

const TONES: Record<BadgeTone, string> = {
  green:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300',
  red: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300',
  amber:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  blue: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-300',
  slate:
    'border-line-strong bg-surface-muted text-muted dark:border-slate-600 dark:bg-slate-500/10 dark:text-slate-300',
  violet:
    'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300',
  sky: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300',
  pink: 'border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-500/25 dark:bg-pink-500/10 dark:text-pink-300',
}

const DOTS: Record<BadgeTone, string> = {
  green: 'bg-emerald-500',
  red: 'bg-rose-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  slate: 'bg-slate-400',
  violet: 'bg-violet-500',
  sky: 'bg-sky-500',
  pink: 'bg-pink-500',
}

export function Badge({ tone = 'slate', children, dot = false, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {dot ? <span className={cn('h-1.5 w-1.5 rounded-full', DOTS[tone])} /> : null}
      {children}
    </span>
  )
}
