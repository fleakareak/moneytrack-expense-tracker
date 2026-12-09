import {
  AlertTriangle,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Target,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { BudgetFormModal } from '@/components/budgets/BudgetFormModal'
import { BudgetStatusBadge } from '@/components/budgets/BudgetStatusBadge'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import {
  currentMonthKey,
  daysInMonth,
  formatMonth,
  getTodayISO,
  shiftMonth,
} from '@/lib/date'
import {
  getBudgetForMonth,
  getBudgetUsage,
  getMonthTransactions,
  getTotals,
} from '@/lib/finance'
import { formatCurrency, formatPercent } from '@/lib/format'
import type { BudgetStatus } from '@/types'

const OVERALL_STATUS_STYLES: Record<BudgetStatus, string> = {
  'on-track': 'border-emerald-300/25 bg-emerald-300/10 text-emerald-300',
  warning: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  over: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
}

const OVERALL_STATUS_LABELS: Record<BudgetStatus, string> = {
  'on-track': 'On track',
  warning: 'Close to limit',
  over: 'Over budget',
}

const BAR_COLORS: Record<BudgetStatus, string> = {
  'on-track': 'bg-emerald-300',
  warning: 'bg-amber-400',
  over: 'bg-rose-400',
}

export default function BudgetsPage() {
  const { transactions, categories, budgets, settings, deleteBudget } = useFinance()
  const { addToast } = useToast()

  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey())
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const budget = getBudgetForMonth(budgets, selectedMonth)
  const usage = getBudgetUsage(budget, transactions, categories)
  const monthTransactions = getMonthTransactions(transactions, selectedMonth)
  const monthTotals = getTotals(monthTransactions)
  const monthExpenses = monthTransactions.filter(
    (transaction) => transaction.type === 'expense',
  )
  const monthLabel = formatMonth(selectedMonth)
  const isCurrentMonth = selectedMonth === currentMonthKey()

  const totalDays = daysInMonth(selectedMonth)
  const elapsedDays = isCurrentMonth
    ? Number(getTodayISO().slice(8, 10))
    : selectedMonth < currentMonthKey()
      ? totalDays
      : 0
  const daysLeft = Math.max(0, totalDays - elapsedDays)

  const budgetedCategoryIds = new Set(
    usage?.categories.map((category) => category.category.id) ?? [],
  )
  const unbudgetedCategories = categories.filter(
    (category) =>
      category.type === 'expense' && !budgetedCategoryIds.has(category.id),
  )

  const overCategories = usage?.categories.filter(
    (category) => category.status === 'over',
  )
  const nearCategories = usage?.categories.filter(
    (category) => category.status === 'warning',
  )

  const warningContent = (() => {
    if (!usage) return null
    if (usage.status === 'over') {
      return {
        tone: 'over' as const,
        title: 'Monthly budget exceeded',
        detail: `You're ${formatCurrency(
          Math.abs(usage.remaining),
          settings.currency,
        )} over your ${formatCurrency(usage.totalLimit, settings.currency)} budget for ${monthLabel}. Review your spending or adjust the plan.`,
      }
    }
    if (usage.status === 'warning') {
      return {
        tone: 'warning' as const,
        title: 'Approaching your monthly budget',
        detail: `You've used ${formatPercent(usage.percentage, 0)} of your budget. ${formatCurrency(
          usage.remaining,
          settings.currency,
        )} remains for the rest of ${monthLabel}.`,
      }
    }
    if (overCategories?.length || nearCategories?.length) {
      const details: string[] = []
      if (overCategories?.length) {
        details.push(
          `${overCategories.map((item) => item.category.name).join(', ')} ${
            overCategories.length === 1 ? 'is' : 'are'
          } over the category limit`,
        )
      }
      if (nearCategories?.length) {
        details.push(
          `${nearCategories.map((item) => item.category.name).join(', ')} ${
            nearCategories.length === 1 ? 'is' : 'are'
          } close to the limit`,
        )
      }
      return {
        tone: 'warning' as const,
        title: 'Some category limits need attention',
        detail: `${details.join('. ')}. Your overall monthly budget is still on track.`,
      }
    }
    return null
  })()

  const handleDeleteBudget = () => {
    deleteBudget(selectedMonth)
    setIsDeleteOpen(false)
    addToast(`Budget for ${monthLabel} removed.`)
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSelectedMonth(shiftMonth(selectedMonth, -1))}
            aria-label="Previous month"
          >
            <ChevronLeft size={17} />
          </button>
          <div className="min-w-[148px] px-1 text-center">
            <p className="text-sm font-bold text-content">{monthLabel}</p>
            <p className="text-[10px] font-medium tracking-wide text-muted uppercase">
              Monthly plan
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSelectedMonth(shiftMonth(selectedMonth, 1))}
            aria-label="Next month"
          >
            <ChevronRight size={17} />
          </button>
          {!isCurrentMonth ? (
            <Button
              variant="ghost"
              size="sm"
              icon={CalendarCheck}
              onClick={() => setSelectedMonth(currentMonthKey())}
              className="ml-1 hidden sm:inline-flex"
            >
              This month
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isCurrentMonth ? (
            <Button
              variant="ghost"
              size="sm"
              icon={CalendarCheck}
              onClick={() => setSelectedMonth(currentMonthKey())}
              className="sm:hidden"
            >
              This month
            </Button>
          ) : null}
          {budget ? (
            <Button
              variant="secondary"
              icon={Trash2}
              onClick={() => setIsDeleteOpen(true)}
            >
              Remove
            </Button>
          ) : null}
          <Button
            icon={budget ? Pencil : Plus}
            onClick={() => setIsFormOpen(true)}
          >
            {budget ? 'Edit budget' : 'Set budget'}
          </Button>
        </div>
      </div>

      {!usage ? (
        <div className="card">
          <EmptyState
            icon={Target}
            title={`No budget for ${monthLabel}`}
            description={`Create a spending plan with an overall limit and category limits. ${
              monthTotals.expenses > 0
                ? `You've recorded ${formatCurrency(
                    monthTotals.expenses,
                    settings.currency,
                  )} in expenses so far this month.`
                : 'Once transactions come in, progress will be tracked automatically.'
            }`}
            action={
              <Button icon={Plus} onClick={() => setIsFormOpen(true)}>
                Set monthly budget
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-5">
          {warningContent ? (
            <div
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
                warningContent.tone === 'over'
                  ? 'border-rose-200 bg-rose-50 dark:border-rose-500/20 dark:bg-rose-500/[0.07]'
                  : 'border-amber-200 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/[0.07]'
              }`}
              role="alert"
            >
              <AlertTriangle
                size={17}
                className={`mt-0.5 shrink-0 ${
                  warningContent.tone === 'over'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
                aria-hidden="true"
              />
              <div>
                <p
                  className={`text-[13px] font-semibold ${
                    warningContent.tone === 'over'
                      ? 'text-rose-900 dark:text-rose-200'
                      : 'text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {warningContent.title}
                </p>
                <p
                  className={`mt-0.5 text-xs leading-relaxed ${
                    warningContent.tone === 'over'
                      ? 'text-rose-700 dark:text-rose-300/80'
                      : 'text-amber-700 dark:text-amber-300/80'
                  }`}
                >
                  {warningContent.detail}
                </p>
              </div>
            </div>
          ) : null}

          <div className="relative overflow-hidden rounded-2xl border border-forest-700/60 bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 p-5 text-white shadow-card sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-12 h-60 w-60 rounded-full bg-sky-500/[0.07] blur-3xl"
            />
            <div className="relative">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                    Monthly budget · {monthLabel}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
                    {formatCurrency(usage.totalSpent, settings.currency)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    spent of {formatCurrency(usage.totalLimit, settings.currency)}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${OVERALL_STATUS_STYLES[usage.status]}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      usage.status === 'over'
                        ? 'bg-rose-400'
                        : usage.status === 'warning'
                          ? 'bg-amber-400'
                          : 'bg-emerald-300'
                    }`}
                  />
                  {OVERALL_STATUS_LABELS[usage.status]}
                </span>
              </div>

              <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${BAR_COLORS[usage.status]}`}
                  style={{ width: `${Math.min(usage.percentage, 100)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-slate-400">
                <span>{formatPercent(usage.percentage, 1)} of budget used</span>
                <span>
                  {usage.status === 'over'
                    ? '100%+ consumed'
                    : `${formatPercent(Math.max(0, 100 - usage.percentage), 0)} remaining`}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
                    Total budget
                  </p>
                  <p className="mt-1 text-[13px] font-semibold break-words tabular-nums">
                    {formatCurrency(usage.totalLimit, settings.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
                    Spent
                  </p>
                  <p className="mt-1 text-[13px] font-semibold break-words tabular-nums">
                    {formatCurrency(usage.totalSpent, settings.currency)}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
                    {usage.remaining >= 0 ? 'Remaining' : 'Over by'}
                  </p>
                  <p
                    className={`mt-1 text-[13px] font-semibold break-words tabular-nums ${
                      usage.remaining < 0 ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {formatCurrency(Math.abs(usage.remaining), settings.currency)}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-[11px] text-slate-500">
                {isCurrentMonth
                  ? daysLeft > 0
                    ? `${daysLeft} day${daysLeft === 1 ? '' : 's'} left this month${
                        usage.remaining > 0
                          ? ` · ${formatCurrency(
                              usage.remaining / daysLeft,
                              settings.currency,
                            )} per day available`
                          : ''
                      }`
                    : 'The month is almost over.'
                  : selectedMonth < currentMonthKey()
                    ? 'This month has ended.'
                    : 'This month is in the future.'}
              </p>
            </div>
          </div>

          <div>
            <SectionHeader
              title="Category limits"
              subtitle={`${usage.categories.length} of ${
                categories.filter((category) => category.type === 'expense').length
              } expense categories tracked`}
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Pencil}
                  onClick={() => setIsFormOpen(true)}
                >
                  Edit limits
                </Button>
              }
            />
            {usage.categories.length === 0 ? (
              <div className="card mt-3">
                <EmptyState
                  icon={Target}
                  title="No category limits yet"
                  description="Add per-category limits to see how each part of your budget is tracking."
                  compact
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Plus}
                      onClick={() => setIsFormOpen(true)}
                    >
                      Add limits
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {usage.categories.map((categoryUsage) => (
                  <div
                    key={categoryUsage.category.id}
                    className="card p-4 transition hover:shadow-card-lg"
                  >
                    <div className="flex items-center gap-3">
                      <CategoryIcon category={categoryUsage.category} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-content">
                          {categoryUsage.category.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted tabular-nums">
                          {formatCurrency(categoryUsage.spent, settings.currency)} of{' '}
                          {formatCurrency(categoryUsage.limit, settings.currency)}
                        </p>
                      </div>
                      <BudgetStatusBadge status={categoryUsage.status} />
                    </div>
                    <ProgressBar
                      value={categoryUsage.percentage}
                      status={categoryUsage.status}
                      size="md"
                      className="mt-3.5"
                      label={`${categoryUsage.category.name} budget usage`}
                    />
                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-muted">
                        {formatPercent(categoryUsage.percentage, 0)} used
                      </span>
                      <span
                        className={`font-semibold tabular-nums ${
                          categoryUsage.remaining < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-muted'
                        }`}
                      >
                        {categoryUsage.remaining < 0
                          ? `${formatCurrency(
                              Math.abs(categoryUsage.remaining),
                              settings.currency,
                            )} over`
                          : `${formatCurrency(
                              categoryUsage.remaining,
                              settings.currency,
                            )} left`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {unbudgetedCategories.length > 0 ? (
            <div className="card p-5">
              <SectionHeader
                title="Not budgeted yet"
                subtitle="These categories have no specific spending limit."
                action={
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Plus}
                    onClick={() => setIsFormOpen(true)}
                  >
                    Add limits
                  </Button>
                }
              />
              <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {unbudgetedCategories.map((category) => {
                  const spent = monthExpenses
                    .filter((transaction) => transaction.categoryId === category.id)
                    .reduce((sum, transaction) => sum + transaction.amount, 0)
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setIsFormOpen(true)}
                      className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-muted/50 p-2.5 text-left transition hover:border-emerald-300 hover:bg-surface-muted dark:hover:border-emerald-500/30"
                    >
                      <CategoryIcon category={category} size="xs" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-content">
                          {category.name}
                        </span>
                        <span className="block text-[10px] text-muted">
                          {formatCurrency(spent, settings.currency)} spent
                        </span>
                      </span>
                      <Plus size={13} className="shrink-0 text-muted" aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}
        </div>
      )}

      <BudgetFormModal
        open={isFormOpen}
        month={selectedMonth}
        onClose={() => setIsFormOpen(false)}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        title="Remove this monthly budget?"
        description={`The budget and category limits for ${monthLabel} will be removed. Your transactions will not be affected.`}
        confirmLabel="Remove budget"
        onConfirm={handleDeleteBudget}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  )
}
