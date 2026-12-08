import { DEFAULT_CURRENCY, getCurrency } from '@/constants/currencies'

interface CurrencyFormatOptions {
  compact?: boolean
  sign?: boolean
}

export function formatCurrency(
  value: number,
  currency = DEFAULT_CURRENCY,
  options: CurrencyFormatOptions = {},
): string {
  const { compact = false, sign = false } = options
  const safeValue = Number.isFinite(value) ? value : 0
  const symbol = getCurrency(currency).symbol

  try {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: compact ? 'compact' : 'standard',
      maximumFractionDigits: compact ? 1 : 2,
      minimumFractionDigits: 0,
    }).format(Math.abs(safeValue))

    if (sign) {
      return `${safeValue < 0 ? '-' : '+'}${formatted}`
    }
    return safeValue < 0 ? `-${formatted}` : formatted
  } catch {
    // Guards against an unsupported currency code from older stored data.
    return `${safeValue < 0 ? '-' : ''}${symbol}${Math.abs(safeValue).toLocaleString('en-US')}`
  }
}

export function formatCompactCurrency(value: number, currency = DEFAULT_CURRENCY): string {
  return formatCurrency(value, currency, { compact: true })
}

export function formatNumber(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)
}

export function formatPercent(value: number, maximumFractionDigits = 0): string {
  if (!Number.isFinite(value)) return '0%'
  return `${new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
  }).format(value)}%`
}

export function getCurrencySymbol(currency: string): string {
  return getCurrency(currency).symbol
}
