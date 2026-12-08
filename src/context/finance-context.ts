import { createContext } from 'react'
import type {
  Budget,
  BudgetInput,
  Category,
  CategoryInput,
  FinanceState,
  Settings,
  Transaction,
  TransactionInput,
} from '@/types'

export interface DeleteCategoryResult {
  ok: boolean
  reason?: string
}

export interface DemoLoadResult {
  transactionsAdded: number
  budgetAdded: boolean
}

export interface FinanceContextValue {
  state: FinanceState
  transactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  settings: Settings
  addTransaction: (input: TransactionInput) => Transaction
  updateTransaction: (id: string, input: TransactionInput) => void
  deleteTransaction: (id: string) => void
  addCategory: (input: CategoryInput) => Category
  deleteCategory: (id: string) => DeleteCategoryResult
  saveBudget: (input: BudgetInput) => void
  deleteBudget: (month: string) => void
  updateSettings: (settings: Partial<Settings>) => void
  clearDemoData: () => void
  loadDemoData: () => DemoLoadResult
  clearAllData: () => void
}

export const FinanceContext = createContext<FinanceContextValue | null>(null)
