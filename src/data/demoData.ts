import { DEFAULT_CURRENCY } from '@/constants/currencies'
import { DATA_VERSION, DEMO_ID_PREFIX } from '@/constants/app'
import { DEFAULT_CATEGORIES } from '@/data/defaultCategories'
import {
  currentMonthKey,
  daysInMonth,
  lastNMonthKeys,
  pad2,
  toISODate,
} from '@/lib/date'
import type { Budget, FinanceState, Transaction, TransactionType } from '@/types'

function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function createDemoTransactions(now = new Date()): Transaction[] {
  const transactions: Transaction[] = []
  const currentKey = currentMonthKey(now)
  const months = lastNMonthKeys(6, currentKey)

  months.forEach((monthKey, monthIndex) => {
    const random = createRandom(4815 + monthIndex * 137)
    const isCurrentMonth = monthKey === currentKey
    const [year, monthNumber] = monthKey.split('-').map(Number)
    const maxDay = isCurrentMonth ? now.getDate() : daysInMonth(monthKey)
    let sequence = 0

    const between = (min: number, max: number) =>
      Math.round((min + random() * (max - min)) / 10) * 10

    const add = (
      day: number,
      title: string,
      amount: number,
      type: TransactionType,
      categoryId: string,
      notes?: string,
    ) => {
      if (day > maxDay) return
      sequence += 1
      const createdAt = new Date(
        year,
        monthNumber - 1,
        day,
        8 + Math.floor(random() * 12),
        Math.floor(random() * 60),
      ).toISOString()

      transactions.push({
        id: `${DEMO_ID_PREFIX}${monthKey}-${sequence}`,
        title,
        amount,
        type,
        categoryId,
        date: `${monthKey}-${pad2(day)}`,
        notes,
        createdAt,
        isDemo: true,
      })
    }

    // Income
    add(5, 'Salary — 1st half', 24000, 'income', 'cat-salary', 'Semi-monthly payout')
    add(20, 'Salary — 2nd half', 24000, 'income', 'cat-salary', 'Semi-monthly payout')
    if (monthIndex % 2 === 0) {
      add(
        12,
        'Freelance design project',
        between(6000, 11000),
        'income',
        'cat-freelance',
        'Website redesign milestone',
      )
    }
    if (monthIndex % 3 === 1) {
      add(22, 'Online store payout', between(2800, 6800), 'income', 'cat-business')
    }
    if (monthIndex === 2) {
      add(8, 'Family allowance', 3000, 'income', 'cat-allowance')
    }

    // Recurring bills
    add(2, 'Netflix subscription', 549, 'expense', 'cat-entertainment')
    add(3, 'Fiber internet', 1699, 'expense', 'cat-bills')
    add(8, 'Mobile data plan', 599, 'expense', 'cat-bills')
    add(10, 'Electricity bill', between(1900, 2850), 'expense', 'cat-bills', 'Meralco')

    // Food & dining
    add(6, 'Weekly groceries', between(2100, 3200), 'expense', 'cat-food')
    add(9, 'Lunch at work', between(380, 780), 'expense', 'cat-food')
    add(13, 'Farmers market', between(850, 1700), 'expense', 'cat-food')
    add(17, 'Coffee & pastries', between(180, 480), 'expense', 'cat-food')
    add(24, 'Dinner with friends', between(760, 1500), 'expense', 'cat-food')

    // Transportation
    add(4, 'Fuel top-up', between(800, 1400), 'expense', 'cat-transportation')
    add(7, 'Ride-hailing', between(260, 620), 'expense', 'cat-transportation')
    add(15, 'Weekend commute', between(350, 900), 'expense', 'cat-transportation')

    // Shopping
    if (monthIndex % 2 === 0) {
      add(11, 'New clothes', between(1500, 3600), 'expense', 'cat-shopping', 'Seasonal sale')
    }
    if (random() > 0.25) {
      add(19, 'Online shopping order', between(450, 1900), 'expense', 'cat-shopping')
    }

    // Entertainment
    add(14, 'Movie night', between(600, 1150), 'expense', 'cat-entertainment')
    if (monthIndex % 2 === 1) {
      add(26, 'Video game', between(900, 2200), 'expense', 'cat-entertainment')
    }

    // Education
    if (monthIndex % 2 === 1) {
      add(
        10,
        'Online course',
        between(1200, 2400),
        'expense',
        'cat-education',
        'Skill development',
      )
    }

    // Health
    add(23, 'Gym membership', 1000, 'expense', 'cat-health')
    if (random() > 0.35) {
      add(16, 'Pharmacy essentials', between(280, 1400), 'expense', 'cat-health')
    }

    // Other
    if (random() > 0.45) {
      add(27, 'Home supplies', between(300, 1200), 'expense', 'cat-others')
    }
    if (random() > 0.6) {
      add(28, 'Pet food & supplies', between(400, 900), 'expense', 'cat-others')
    }
  })

  return transactions.sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  )
}

export function createDemoBudget(monthKey = currentMonthKey()): Budget {
  return {
    month: monthKey,
    totalLimit: 25000,
    categoryLimits: [
      { categoryId: 'cat-food', limit: 5000 },
      { categoryId: 'cat-transportation', limit: 2500 },
      { categoryId: 'cat-shopping', limit: 3500 },
      { categoryId: 'cat-bills', limit: 5000 },
      { categoryId: 'cat-entertainment', limit: 650 },
      { categoryId: 'cat-education', limit: 2000 },
      { categoryId: 'cat-health', limit: 1500 },
      { categoryId: 'cat-others', limit: 1000 },
    ],
    isDemo: true,
  }
}

export function createInitialState(): FinanceState {
  const month = currentMonthKey()
  return {
    version: DATA_VERSION,
    transactions: createDemoTransactions(),
    categories: DEFAULT_CATEGORIES,
    budgets: [createDemoBudget(month)],
    settings: {
      currency: DEFAULT_CURRENCY,
      theme: 'light',
    },
  }
}

export function createDemoSeed(
  existingBudgets: Budget[],
  now = new Date(),
): { transactions: Transaction[]; budgets: Budget[] } {
  const month = currentMonthKey(now)
  const hasBudgetForMonth = existingBudgets.some((budget) => budget.month === month)
  return {
    transactions: createDemoTransactions(now),
    budgets: hasBudgetForMonth ? [] : [createDemoBudget(month)],
  }
}

export function todayISOForDemo(now = new Date()): string {
  return toISODate(now)
}
