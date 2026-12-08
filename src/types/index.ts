export type TransactionType = 'income' | 'expense'

export type ThemeMode = 'light' | 'dark'

export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest'

export type BudgetStatus = 'on-track' | 'warning' | 'over'

export interface Transaction {
  id: string
  title: string
  amount: number
  type: TransactionType
  categoryId: string
  date: string
  notes?: string
  createdAt: string
  /** Sample data can be removed from Settings without touching real records. */
  isDemo?: boolean
}

export interface Category {
  id: string
  name: string
  type: TransactionType
  color: string
  icon: string
  isCustom?: boolean
}

export interface CategoryLimit {
  categoryId: string
  limit: number
}

export interface Budget {
  /** Month key in YYYY-MM format. */
  month: string
  totalLimit: number
  categoryLimits: CategoryLimit[]
  isDemo?: boolean
}

export interface Settings {
  currency: string
  theme: ThemeMode
}

export interface FinanceState {
  version: number
  transactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  settings: Settings
}

export interface TransactionInput {
  title: string
  amount: number
  type: TransactionType
  categoryId: string
  date: string
  notes?: string
}

export interface BudgetInput {
  month: string
  totalLimit: number
  categoryLimits: CategoryLimit[]
}

export interface CategoryInput {
  name: string
  type: TransactionType
  color: string
  icon: string
}

export interface CategorySpending {
  category: Category
  total: number
  percentage: number
  count: number
}

export interface MonthlySeriesPoint {
  month: string
  label: string
  shortLabel: string
  income: number
  expenses: number
  net: number
}

export interface CategoryBudgetUsage {
  category: Category
  limit: number
  spent: number
  remaining: number
  percentage: number
  status: BudgetStatus
}

export interface BudgetUsage {
  totalLimit: number
  totalSpent: number
  remaining: number
  percentage: number
  status: BudgetStatus
  categories: CategoryBudgetUsage[]
}
