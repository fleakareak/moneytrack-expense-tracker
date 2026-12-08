import { useMemo } from 'react'
import { useFinance } from '@/hooks/useFinance'

export interface ChartTheme {
  axis: string
  grid: string
  tooltipBg: string
  tooltipBorder: string
  tooltipText: string
  income: string
  expense: string
  net: string
}

export function useChartTheme(): ChartTheme {
  const { settings } = useFinance()

  return useMemo(
    () =>
      settings.theme === 'dark'
        ? {
            axis: '#7c8ba3',
            grid: '#1c2940',
            tooltipBg: '#111c2e',
            tooltipBorder: '#2a3a54',
            tooltipText: '#e8eef9',
            income: '#34d399',
            expense: '#fb7185',
            net: '#38bdf8',
          }
        : {
            axis: '#94a3b8',
            grid: '#e9eef5',
            tooltipBg: '#ffffff',
            tooltipBorder: '#e6eaf1',
            tooltipText: '#0f172a',
            income: '#10b981',
            expense: '#f43f5e',
            net: '#0ea5e9',
          },
    [settings.theme],
  )
}
