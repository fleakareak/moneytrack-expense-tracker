import { ChartNoAxesColumn } from 'lucide-react'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from '@/components/charts/ChartTooltip'
import { EmptyState } from '@/components/ui/EmptyState'
import { useChartTheme } from '@/hooks/useChartTheme'
import { formatCompactCurrency } from '@/lib/format'
import type { MonthlySeriesPoint } from '@/types'

interface IncomeExpenseChartProps {
  data: MonthlySeriesPoint[]
  currency: string
  height?: number
  showNetLine?: boolean
}

export function IncomeExpenseChart({
  data,
  currency,
  height = 270,
  showNetLine = false,
}: IncomeExpenseChartProps) {
  const theme = useChartTheme()
  const hasData = data.some((point) => point.income > 0 || point.expenses > 0)

  if (!hasData) {
    return (
      <div className="flex items-center justify-center" style={{ height }}>
        <EmptyState
          icon={ChartNoAxesColumn}
          title="No activity in this period"
          description="Add a transaction and your income and spending trends will appear here."
          compact
        />
      </div>
    )
  }

  const findFullLabel = (shortLabel: string) =>
    data.find((point) => point.shortLabel === shortLabel)?.label ?? shortLabel

  return (
    <div>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
            barGap={5}
          >
            <defs>
              <linearGradient id="incomeBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.income} stopOpacity={0.95} />
                <stop offset="100%" stopColor={theme.income} stopOpacity={0.65} />
              </linearGradient>
              <linearGradient id="expenseBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.expense} stopOpacity={0.92} />
                <stop offset="100%" stopColor={theme.expense} stopOpacity={0.55} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 4"
              vertical={false}
              stroke={theme.grid}
            />
            <XAxis
              dataKey="shortLabel"
              axisLine={false}
              tickLine={false}
              interval={data.length > 8 ? 1 : 0}
              tick={{ fill: theme.axis, fontSize: 11, fontWeight: 500 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={54}
              tick={{ fill: theme.axis, fontSize: 10.5 }}
              tickFormatter={(value: number) => formatCompactCurrency(value, currency)}
            />
            <Tooltip
              cursor={{ fill: theme.grid, fillOpacity: 0.45 }}
              content={
                <ChartTooltip
                  currency={currency}
                  labelFormatter={findFullLabel}
                />
              }
            />
            <Bar
              dataKey="income"
              name="Income"
              fill="url(#incomeBar)"
              radius={[5, 5, 2, 2]}
              maxBarSize={30}
              isAnimationActive={false}
            />
            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="url(#expenseBar)"
              radius={[5, 5, 2, 2]}
              maxBarSize={30}
              isAnimationActive={false}
            />
            {showNetLine ? (
              <Line
                type="monotone"
                dataKey="net"
                name="Net"
                stroke={theme.net}
                strokeWidth={2}
                dot={{ r: 2.5, fill: theme.net, strokeWidth: 0 }}
                activeDot={{ r: 4.5, strokeWidth: 2, stroke: theme.tooltipBg }}
                isAnimationActive={false}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-medium text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-300" />
          Income
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-600 dark:bg-rose-300" />
          Expenses
        </span>
        {showNetLine ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full bg-sky-600 dark:bg-sky-300" />
            Net savings
          </span>
        ) : null}
      </div>
    </div>
  )
}
