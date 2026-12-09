import { ChartLine } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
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
          icon={ChartLine}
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
          <LineChart
            data={data}
            margin={{ top: 8, right: 10, left: 0, bottom: 0 }}
          >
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
              cursor={{
                stroke: theme.axis,
                strokeOpacity: 0.35,
                strokeWidth: 1,
                strokeDasharray: '3 3',
              }}
              content={
                <ChartTooltip
                  currency={currency}
                  labelFormatter={findFullLabel}
                />
              }
            />
            <Line
              type="monotone"
              dataKey="income"
              name="Income"
              stroke={theme.income}
              strokeWidth={2.25}
              dot={{
                r: 3,
                fill: theme.tooltipBg,
                stroke: theme.income,
                strokeWidth: 2,
              }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme.tooltipBg }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke={theme.expense}
              strokeWidth={2.25}
              dot={{
                r: 3,
                fill: theme.tooltipBg,
                stroke: theme.expense,
                strokeWidth: 2,
              }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme.tooltipBg }}
              isAnimationActive={false}
            />
            {showNetLine ? (
              <Line
                type="monotone"
                dataKey="net"
                name="Net"
                stroke={theme.net}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={false}
                activeDot={{ r: 4.5, strokeWidth: 2, stroke: theme.tooltipBg }}
                isAnimationActive={false}
              />
            ) : null}
          </LineChart>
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
            <span className="w-3 border-t-2 border-dashed border-sky-600 dark:border-sky-300" />
            Net savings
          </span>
        ) : null}
      </div>
    </div>
  )
}
