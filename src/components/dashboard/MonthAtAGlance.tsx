import { CalendarClock, Landmark, Receipt, TrendingUp } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'
import type { Transaction } from '@/types'

interface MonthAtAGlanceProps {
  transactions: Transaction[]
  income: number
  expenses: number
  currency: string
  elapsedDays: number
  monthLabel: string
}

export function MonthAtAGlance({
  transactions,
  income,
  expenses,
  currency,
  elapsedDays,
  monthLabel,
}: MonthAtAGlanceProps) {
  const expenseTransactions = transactions.filter(
    (transaction) => transaction.type === 'expense',
  )
  const largestExpense = expenseTransactions.reduce<Transaction | null>(
    (largest, transaction) =>
      !largest || transaction.amount > largest.amount ? transaction : largest,
    null,
  )
  const dailyAverage = elapsedDays > 0 ? expenses / elapsedDays : 0
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0

  const stats = [
    {
      label: 'Daily average',
      value: formatCurrency(dailyAverage, currency, { compact: true }),
      hint: `Across ${formatNumber(elapsedDays)} day${elapsedDays === 1 ? '' : 's'}`,
      icon: CalendarClock,
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10',
    },
    {
      label: 'Savings rate',
      value: formatPercent(savingsRate, 0),
      hint: savingsRate >= 20 ? 'Healthy pace' : 'Room to improve',
      icon: TrendingUp,
      tone:
        savingsRate >= 20
          ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10'
          : 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10',
    },
    {
      label: 'Transactions',
      value: formatNumber(transactions.length),
      hint: `${formatNumber(expenseTransactions.length)} expenses logged`,
      icon: Receipt,
      tone: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10',
    },
    {
      label: 'Largest expense',
      value: largestExpense
        ? formatCurrency(largestExpense.amount, currency, { compact: true })
        : '—',
      hint: largestExpense ? largestExpense.title : 'No expenses yet',
      icon: Landmark,
      tone: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10',
    },
  ]

  return (
    <div className="card p-5 sm:p-6">
      <SectionHeader title="This month at a glance" subtitle={monthLabel} />
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-line bg-surface-muted/60 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[9px] font-semibold tracking-wide text-muted uppercase">
                  {stat.label}
                </p>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${stat.tone}`}
                >
                  <Icon size={12} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 truncate text-sm font-bold text-content tabular-nums">
                {stat.value}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-muted" title={stat.hint}>
                {stat.hint}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
