import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
  className?: string
  compact?: boolean
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 text-center',
        compact ? 'py-10' : 'py-16',
        className,
      )}
    >
      <div className="relative mb-4">
        <div className="absolute inset-0 scale-125 rounded-full border border-dashed border-line-strong" />
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface-muted text-muted shadow-xs">
          <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
        </div>
      </div>
      <h3 className="text-sm font-semibold text-content">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  )
}
