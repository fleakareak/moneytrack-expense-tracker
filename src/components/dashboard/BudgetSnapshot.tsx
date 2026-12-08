import { ArrowUpRight, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BudgetStatusBadge } from '@/components/budgets/BudgetStatusBadge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { formatCurrency, formatPercent } from '@/lib/format'
import type { BudgetUsage } from '@/types'

interface BudgetSnapshotProps {
  usage: BudgetUsage | null
  monthLabel: string
  currency: string
}

export function BudgetSnapshot({
  usage,
  monthLabel,
  currency,
}: BudgetSnapshotProps) {
  const warningCount = usage
    ? usage.categories.filter((category) => category.status === 'over').length
    : 0
  const nearCount = usage
    ? usage.categories.filter((category) => category.status === 'warning').length
    : 0

  return (
    <div className="card p-5 sm:p-6">
      <SectionHeader
        title="Budget snapshot"
        subtitle={monthLabel}
        action={
          <Link
            to="/budgets"
            className="icon-btn h-8 w-8"
            aria-label="Manage budgets"
            title="Manage budgets"
          >
            <ArrowUpRight size={15} />
          </Link>
        }
      />

      {usage ? (
        <div className="mt-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted">Spent so far</p>
              <p className="mt-0.5 text-xl font-bold tracking-tight text-content tabular-nums">
                {formatCurrency(usage.totalSpent, currency)}
              </p>
            </div>
            <BudgetStatusBadge status={usage.status} />
          </div>

          <ProgressBar
            value={usage.percentage}
            status={usage.status}
            size="md"
            className="mt-3.5"
            label="Overall monthly budget usage"
          />
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
            <span className="font-medium">{formatPercent(usage.percentage, 0)} used</span>
            <span>of {formatCurrency(usage.totalLimit, currency)}</span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-surface-muted px-3.5 py-3">
            <span className="text-xs font-medium text-muted">
              {usage.remaining >= 0 ? 'Remaining this month' : 'Over budget by'}
            </span>
            <span
              className={`text-sm font-bold tabular-nums ${
                usage.remaining >= 0
                  ? 'text-content'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {formatCurrency(Math.abs(usage.remaining), currency)}
            </span>
          </div>

          {usage.categories.length > 0 ? (
            <div className="mt-4 border-t border-line pt-3.5">
              <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                Category watch
              </p>
              <ul className="mt-2.5 space-y-2">
                {usage.categories.slice(0, 3).map((categoryUsage) => (
                  <li key={categoryUsage.category.id}>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-muted">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: categoryUsage.category.color }}
                        />
                        <span className="truncate">{categoryUsage.category.name}</span>
                      </span>
                      <span className="shrink-0 font-semibold text-content tabular-nums">
                        {formatPercent(categoryUsage.percentage, 0)}
                      </span>
                    </div>
                    <ProgressBar
                      value={categoryUsage.percentage}
                      status={categoryUsage.status}
                      size="sm"
                      className="mt-1"
                      label={`${categoryUsage.category.name} budget usage`}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {warningCount > 0 || nearCount > 0 ? (
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              {warningCount > 0 ? (
                <span className="font-semibold text-rose-600 dark:text-rose-400">
                  {warningCount} categor{warningCount === 1 ? 'y is' : 'ies are'} over
                  budget
                </span>
              ) : (
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {nearCount} categor{nearCount === 1 ? 'y is' : 'ies are'} close to the
                  limit
                </span>
              )}
              {'. '}
              <Link
                to="/budgets"
                className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                Review limits
              </Link>
            </p>
          ) : (
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Nice work — every category is comfortably within its limit.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-surface-muted/60 px-5 py-7 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-muted shadow-xs">
            <Target size={20} aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-content">No budget set</p>
          <p className="mt-1 max-w-[210px] text-xs leading-relaxed text-muted">
            Set a monthly limit to give your spending a clear finish line.
          </p>
          <Link
            to="/budgets"
            className="mt-3 text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Create a budget
          </Link>
        </div>
      )}
    </div>
  )
}
