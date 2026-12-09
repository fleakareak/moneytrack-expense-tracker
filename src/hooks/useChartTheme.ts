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
            axis: '#94aa9c',
            grid: '#1c3526',
            tooltipBg: '#0b1d13',
            tooltipBorder: '#2a4b35',
            tooltipText: '#ecf8ef',
            income: '#92ff5f',
            expense: '#de8171',
            net: '#66d6d0',
          }
        : {
            axis: '#667a6c',
            grid: '#e3ece3',
            tooltipBg: '#ffffff',
            tooltipBorder: '#ccdacc',
            tooltipText: '#0f3b27',
            income: '#1f7a4b',
            expense: '#b44c40',
            net: '#208f89',
          },
    [settings.theme],
  )
}
