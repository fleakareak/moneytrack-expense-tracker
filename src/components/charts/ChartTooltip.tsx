import { formatCurrency } from '@/lib/format'

interface TooltipPayloadEntry {
  name?: string | number
  value?: number | string
  color?: string
  dataKey?: string | number
  payload?: Record<string, unknown> & {
    percentage?: number
    fill?: string
  }
}

interface ChartTooltipProps {
  active?: boolean
  payload?: TooltipPayloadEntry[]
  label?: string | number
  currency: string
  labelFormatter?: (label: string) => string
  showPercentage?: boolean
}

export function ChartTooltip({
  active,
  payload,
  label,
  currency,
  labelFormatter,
  showPercentage = false,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null

  const labelText =
    label !== undefined && label !== '' ? String(label) : undefined

  return (
    <div className="min-w-40 rounded-xl border border-line bg-surface/95 p-3 text-xs shadow-xl backdrop-blur">
      {labelText ? (
        <p className="mb-2 font-semibold text-content">
          {labelFormatter ? labelFormatter(labelText) : labelText}
        </p>
      ) : null}
      <div className="space-y-1.5">
        {payload.map((entry, index) => {
          const numericValue =
            typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0)
          const percentage = entry.payload?.percentage
          return (
            <div
              key={`${String(entry.dataKey ?? entry.name ?? index)}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-1.5 text-muted">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color ?? entry.payload?.fill ?? '#10b981' }}
                />
                <span className="capitalize">{String(entry.name ?? '')}</span>
              </span>
              <span className="font-semibold text-content">
                {formatCurrency(numericValue, currency)}
                {showPercentage && typeof percentage === 'number' ? (
                  <span className="ml-1.5 font-normal text-muted">
                    {percentage.toFixed(1)}%
                  </span>
                ) : null}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
