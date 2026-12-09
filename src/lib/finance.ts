import type {
  Budget,
  BudgetStatus,
  BudgetUsage,
  Category,
  CategoryBudgetUsage,
  CategorySpending,
  MonthlySeriesPoint,
  Transaction,
  TransactionType,
} from '@/types'
import { formatMonth, formatMonthShort, monthKeyFromISO, monthRange } from '@/lib/date'

export function getTotals(transactions: Transaction[]): {
  income: number
  expenses: number
  balance: number
} {
  let income = 0
  let expenses = 0

  for (const transaction of transactions) {
    if (transaction.type === 'income') income += transaction.amount
    else expenses += transaction.amount
  }

  return { income, expenses, balance: income - expenses }
}

export function getTotalByType(transactions: Transaction[], type: TransactionType): number {
  return transactions.reduce(
    (total, transaction) =>
      transaction.type === type ? total + transaction.amount : total,
    0,
  )
}

export function getMonthTransactions(
  transactions: Transaction[],
  monthKey: string,
): Transaction[] {
  return transactions.filter((transaction) => monthKeyFromISO(transaction.date) === monthKey)
}

export function getTransactionsBetween(
  transactions: Transaction[],
  startDate: string,
  endDate: string,
): Transaction[] {
  return transactions.filter(
    (transaction) => transaction.date >= startDate && transaction.date <= endDate,
  )
}

export function getYearTransactions(transactions: Transaction[], year: number): Transaction[] {
  const prefix = `${year}-`
  return transactions.filter((transaction) => transaction.date.startsWith(prefix))
}

export function getCategoryById(categories: Category[], categoryId: string): Category {
  return (
    categories.find((category) => category.id === categoryId) ?? {
      id: categoryId,
      name: 'Uncategorized',
      type: 'expense',
      color: '#829787',
      icon: 'shapes',
    }
  )
}

export function getCategorySpending(
  transactions: Transaction[],
  categories: Category[],
): CategorySpending[] {
  const expenses = transactions.filter((transaction) => transaction.type === 'expense')
  const total = expenses.reduce((sum, transaction) => sum + transaction.amount, 0)
  const byCategory = new Map<string, { total: number; count: number }>()

  for (const transaction of expenses) {
    const current = byCategory.get(transaction.categoryId) ?? { total: 0, count: 0 }
    current.total += transaction.amount
    current.count += 1
    byCategory.set(transaction.categoryId, current)
  }

  return Array.from(byCategory.entries())
    .map(([categoryId, stats]) => ({
      category: getCategoryById(categories, categoryId),
      total: stats.total,
      count: stats.count,
      percentage: total > 0 ? (stats.total / total) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total)
}

export function getMonthlySeries(
  transactions: Transaction[],
  months: string[],
): MonthlySeriesPoint[] {
  return months.map((month) => {
    const monthTransactions = getMonthTransactions(transactions, month)
    const totals = getTotals(monthTransactions)
    return {
      month,
      label: formatMonth(month),
      shortLabel: formatMonthShort(month),
      income: totals.income,
      expenses: totals.expenses,
      net: totals.balance,
    }
  })
}

export function getBudgetForMonth(budgets: Budget[], monthKey: string): Budget | undefined {
  return budgets.find((budget) => budget.month === monthKey)
}

export function getBudgetStatus(percentage: number): BudgetStatus {
  if (percentage > 100) return 'over'
  if (percentage >= 80) return 'warning'
  return 'on-track'
}

export function getBudgetUsage(
  budget: Budget | undefined,
  transactions: Transaction[],
  categories: Category[],
): BudgetUsage | null {
  if (!budget) return null

  const range = monthRange(budget.month)
  const monthExpenses = transactions.filter(
    (transaction) =>
      transaction.type === 'expense' &&
      transaction.date >= range.start &&
      transaction.date <= range.end,
  )
  const totalSpent = monthExpenses.reduce((sum, transaction) => sum + transaction.amount, 0)
  const percentage = budget.totalLimit > 0 ? (totalSpent / budget.totalLimit) * 100 : 0

  const categoryBreakdown: CategoryBudgetUsage[] = budget.categoryLimits
    .map((categoryLimit) => {
      const category = categories.find(
        (item) => item.id === categoryLimit.categoryId && item.type === 'expense',
      )
      if (!category) return null

      const spent = monthExpenses
        .filter((transaction) => transaction.categoryId === category.id)
        .reduce((sum, transaction) => sum + transaction.amount, 0)
      const categoryPercentage =
        categoryLimit.limit > 0 ? (spent / categoryLimit.limit) * 100 : 0

      return {
        category,
        limit: categoryLimit.limit,
        spent,
        remaining: categoryLimit.limit - spent,
        percentage: categoryPercentage,
        status: getBudgetStatus(categoryPercentage),
      }
    })
    .filter((item): item is CategoryBudgetUsage => item !== null)
    .sort((a, b) => b.percentage - a.percentage)

  return {
    totalLimit: budget.totalLimit,
    totalSpent,
    remaining: budget.totalLimit - totalSpent,
    percentage,
    status: getBudgetStatus(percentage),
    categories: categoryBreakdown,
  }
}

export function getPercentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null
  return ((current - previous) / previous) * 100
}

export function getSavingsRate(income: number, expenses: number): number {
  if (income <= 0) return 0
  return ((income - expenses) / income) * 100
}

export function sortTransactions(
  transactions: Transaction[],
  sort: 'newest' | 'oldest' | 'highest' | 'lowest',
): Transaction[] {
  const sorted = [...transactions]

  switch (sort) {
    case 'newest':
      sorted.sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
      )
      break
    case 'oldest':
      sorted.sort(
        (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt),
      )
      break
    case 'highest':
      sorted.sort((a, b) => b.amount - a.amount)
      break
    case 'lowest':
      sorted.sort((a, b) => a.amount - b.amount)
      break
  }

  return sorted
}
