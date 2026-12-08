import { PieChart as PieChartIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartTooltip } from '@/components/charts/ChartTooltip'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatCurrency } from '@/lib/format'
import type { CategorySpending } from '@/types'

interface DonutSlice {
  name: string
  value: number
  color: string
  percentage: number
}

interface CategoryDonutChartProps {
  data: CategorySpending[]
  currency: string
  height?: number
  maxSlices?: number
  showLegend?: boolean
  centerLabel?: string
}

export function CategoryDonutChart({
  data,
  currency,
  height = 200,
  maxSlices = 5,
  showLegend = true,
  centerLabel = 'Total spent',
}: CategoryDonutChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const { slices, total } = useMemo(() => {
    const sorted = [...data].sort((a, b) => b.total - a.total)
    const visible = sorted.slice(0, maxSlices)
    const rest = sorted.slice(maxSlices)
    const restTotal = rest.reduce((sum, item) => sum + item.total, 0)
    const totalSpent = sorted.reduce((sum, item) => sum + item.total, 0)

    const mapped: DonutSlice[] = visible.map((item) => ({
      name: item.category.name,
      value: item.total,
      color: item.category.color,
      percentage: item.percentage,
    }))

    if (restTotal > 0) {
      mapped.push({
        name: 'Other categories',
        value: restTotal,
        color: '#94a3b8',
        percentage: totalSpent > 0 ? (restTotal / totalSpent) * 100 : 0,
      })
    }

    return { slices: mapped, total: totalSpent }
  }, [data, maxSlices])

  const hasData = total > 0

  if (!hasData) {
    return (
      <EmptyState
        icon={PieChartIcon}
        title="No expenses yet"
        description="Expense categories will appear here once you start spending."
        compact
      />
    )
  }

  return (
    <div>
      <div className="relative" style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="66%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="none"
              cornerRadius={4}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {slices.map((slice, index) => (
                <Cell
                  key={slice.name}
                  fill={slice.color}
                  fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.35}
                  className="transition-opacity duration-200 outline-none"
                />
              ))}
            </Pie>
            <Tooltip
              content={
                <ChartTooltip
                  currency={currency}
                  showPercentage
                />
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-medium tracking-wide text-muted uppercase">
            {centerLabel}
          </span>
          <span className="mt-0.5 max-w-[105px] truncate text-base font-bold text-content tabular-nums">
            {formatCurrency(total, currency, { compact: true })}
          </span>
          <span className="mt-0.5 text-[10px] text-muted">
            {slices.length} categor{slices.length === 1 ? 'y' : 'ies'}
          </span>
        </div>
      </div>

      {showLegend ? (
        <ul className="mt-3 space-y-1.5">
          {slices.map((slice, index) => (
            <li
              key={slice.name}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              className="flex items-center gap-2 rounded-md px-1 py-0.5 text-xs transition-colors hover:bg-surface-muted"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: slice.color }}
              />
              <span className="min-w-0 flex-1 truncate text-muted">{slice.name}</span>
              <span className="font-semibold text-content tabular-nums">
                {slice.percentage.toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <span className="sr-only">
        Total spending {formatCurrency(total, currency)}
      </span>
    </div>
  )
}
