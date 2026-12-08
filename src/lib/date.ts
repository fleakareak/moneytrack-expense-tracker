const MONTH_YEAR_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
})

const MONTH_SHORT_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'short' })

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const DATE_SHORT_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

const WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-US', { weekday: 'long' })

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function parseISODate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = parseISODate(value)
  return !Number.isNaN(date.getTime()) && toISODate(date) === value
}

export function getTodayISO(): string {
  return toISODate(new Date())
}

export function currentMonthKey(date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`
}

export function monthKeyFromISO(isoDate: string): string {
  return isoDate.slice(0, 7)
}

export function buildMonthKey(year: number, monthIndex: number): string {
  return `${year}-${pad2(monthIndex + 1)}`
}

export function formatMonth(monthKey: string, style: 'long' | 'short' = 'long'): string {
  const date = parseISODate(`${monthKey}-01`)
  return style === 'long' ? MONTH_YEAR_FORMAT.format(date) : MONTH_SHORT_FORMAT.format(date)
}

export function formatMonthShort(monthKey: string): string {
  return MONTH_SHORT_FORMAT.format(parseISODate(`${monthKey}-01`))
}

export function formatDate(isoDate: string): string {
  return DATE_FORMAT.format(parseISODate(isoDate))
}

export function formatDateCompact(isoDate: string): string {
  return DATE_SHORT_FORMAT.format(parseISODate(isoDate))
}

export function formatWeekday(isoDate: string): string {
  return WEEKDAY_FORMAT.format(parseISODate(isoDate))
}

export function formatRelativeDate(isoDate: string, todayISO = getTodayISO()): string {
  if (isoDate === todayISO) return 'Today'
  const yesterday = new Date(parseISODate(todayISO))
  yesterday.setDate(yesterday.getDate() - 1)
  if (isoDate === toISODate(yesterday)) return 'Yesterday'
  return formatDateCompact(isoDate)
}

export function shiftMonth(monthKey: string, delta: number): string {
  const date = parseISODate(`${monthKey}-01`)
  date.setMonth(date.getMonth() + delta)
  return currentMonthKey(date)
}

export function lastNMonthKeys(count: number, endMonth = currentMonthKey()): string[] {
  const keys: string[] = []
  for (let index = count - 1; index >= 0; index -= 1) {
    keys.push(shiftMonth(endMonth, -index))
  }
  return keys
}

export function daysInMonth(monthKey: string): number {
  const [year, month] = monthKey.split('-').map(Number)
  return new Date(year, month, 0).getDate()
}

export function monthRange(monthKey: string): { start: string; end: string } {
  return {
    start: `${monthKey}-01`,
    end: `${monthKey}-${pad2(daysInMonth(monthKey))}`,
  }
}

export function getYear(monthKey: string): number {
  return Number(monthKey.slice(0, 4))
}

export function monthsInYear(year: number): string[] {
  return Array.from({ length: 12 }, (_, monthIndex) => buildMonthKey(year, monthIndex))
}

export function isDateWithinRange(
  isoDate: string,
  startDate?: string,
  endDate?: string,
): boolean {
  if (startDate && isoDate < startDate) return false
  if (endDate && isoDate > endDate) return false
  return true
}

export function dayOfMonth(isoDate: string): number {
  return Number(isoDate.slice(8, 10))
}
