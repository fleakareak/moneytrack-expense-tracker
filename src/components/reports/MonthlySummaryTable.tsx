import { ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { formatMonth } from '@/lib/date'
import { getSavingsRate } from '@/lib/finance'
import { formatCurrency, formatPercent } from '@/lib/format'
import type { MonthlySeriesPoint } from '@/types'

interface MonthlySummaryTableProps {
  points: MonthlySeriesPoint[]
  currency: string
  highlightMonth?: string
  onSelectMonth: (month: string) => void
}

export function MonthlySummaryTable({
  points,
  currency,
  highlightMonth,
  onSelectMonth,
}: MonthlySummaryTableProps) {
  const totals = points.reduce(
    (sum, point) => ({
      income: sum.income + point.income,
      expenses: sum.expenses + point.expenses,
    }),
    { income: 0, expenses: 0 },
  )
  const totalNet = totals.income - totals.expenses
  const totalSavingsRate = getSavingsRate(totals.income, totals.expenses)

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse">
        <thead>
          <tr className="border-b border-line bg-surface-muted/60">
            <th className="table-th pl-5">Month</th>
            <th className="table-th text-right">Income</th>
            <th className="table-th text-right">Expenses</th>
            <th className="table-th text-right">Net</th>
            <th className="table-th text-right">Savings rate</th>
            <th className="table-th pr-5 text-right">
              <span className="sr-only">Open report</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {points.map((point) => {
            const rate = point.income > 0 ? getSavingsRate(point.income, point.expenses) : null
            const isHighlighted = highlightMonth === point.month
            return (
              <tr
                key={point.month}
                className={
                  isHighlighted
                    ? 'bg-emerald-50/50 dark:bg-emerald-500/[0.045]'
                    : 'transition-colors hover:bg-surface-muted/50'
                }
              >
                <td className="table-td pl-5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-content">
                      {formatMonth(point.month)}
                    </span>
                    {isHighlighted ? (
                      <Badge tone="green" className="px-1.5 py-0.5 text-[9px]">
                        Selected
                      </Badge>
                    ) : null}
                  </div>
                </td>
                <td className="table-td text-right text-emerald-600 tabular-nums dark:text-emerald-400">
                  {formatCurrency(point.income, currency)}
                </td>
                <td className="table-td text-right text-rose-600 tabular-nums dark:text-rose-400">
                  {formatCurrency(point.expenses, currency)}
                </td>
                <td
                  className={`table-td text-right font-semibold tabular-nums ${
                    point.net >= 0
                      ? 'text-content'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatCurrency(point.net, currency)}
                </td>
                <td className="table-td text-right text-muted tabular-nums">
                  {rate === null ? '—' : formatPercent(rate, 1)}
                </td>
                <td className="table-td pr-5 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectMonth(point.month)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:bg-surface hover:text-content focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
                    aria-label={`Open report for ${formatMonth(point.month)}`}
                    title="Open monthly report"
                  >
                    <ChevronRight size={15} />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-line bg-surface-muted/40">
            <td className="table-td pl-5 font-semibold text-content">Total</td>
            <td className="table-td text-right font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatCurrency(totals.income, currency)}
            </td>
            <td className="table-td text-right font-semibold text-rose-600 tabular-nums dark:text-rose-400">
              {formatCurrency(totals.expenses, currency)}
            </td>
            <td
              className={`table-td text-right font-bold tabular-nums ${
                totalNet >= 0 ? 'text-content' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {formatCurrency(totalNet, currency)}
            </td>
            <td className="table-td text-right font-semibold text-muted tabular-nums">
              {totals.income > 0 ? formatPercent(totalSavingsRate, 1) : '—'}
            </td>
            <td className="pr-5" />
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
