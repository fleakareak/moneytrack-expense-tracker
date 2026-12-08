import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DATA_VERSION } from '@/constants/app'
import { FinanceContext, type DemoLoadResult } from '@/context/finance-context'
import { DEFAULT_CATEGORIES } from '@/data/defaultCategories'
import { createDemoSeed, createInitialState } from '@/data/demoData'
import { createId } from '@/lib/id'
import { loadState, saveState } from '@/lib/storage'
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

interface FinanceProviderProps {
  children: ReactNode
}

export function FinanceProvider({ children }: FinanceProviderProps) {
  const [state, setState] = useState<FinanceState>(
    () => loadState() ?? createInitialState(),
  )

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', state.settings.theme === 'dark')
    root.style.colorScheme = state.settings.theme
  }, [state.settings.theme])

  const addTransaction = useCallback((input: TransactionInput): Transaction => {
    const transaction: Transaction = {
      ...input,
      title: input.title.trim(),
      notes: input.notes?.trim() || undefined,
      id: createId(),
      createdAt: new Date().toISOString(),
    }

    setState((previous) => ({
      ...previous,
      transactions: [transaction, ...previous.transactions],
    }))

    return transaction
  }, [])

  const updateTransaction = useCallback((id: string, input: TransactionInput) => {
    setState((previous) => ({
      ...previous,
      transactions: previous.transactions.map((transaction) =>
        transaction.id === id
          ? {
              ...transaction,
              ...input,
              title: input.title.trim(),
              notes: input.notes?.trim() || undefined,
              isDemo: false,
            }
          : transaction,
      ),
    }))
  }, [])

  const deleteTransaction = useCallback((id: string) => {
    setState((previous) => ({
      ...previous,
      transactions: previous.transactions.filter((transaction) => transaction.id !== id),
    }))
  }, [])

  const addCategory = useCallback((input: CategoryInput): Category => {
    const category: Category = {
      id: createId(),
      name: input.name.trim(),
      type: input.type,
      color: input.color,
      icon: input.icon,
      isCustom: true,
    }

    setState((previous) => ({
      ...previous,
      categories: [...previous.categories, category],
    }))

    return category
  }, [])

  const deleteCategory = useCallback(
    (id: string) => {
      const category = state.categories.find((item) => item.id === id)
      if (!category) return { ok: false, reason: 'Category not found.' }
      if (!category.isCustom) {
        return { ok: false, reason: 'Default categories cannot be removed.' }
      }

      const usageCount = state.transactions.filter(
        (transaction) => transaction.categoryId === id,
      ).length

      if (usageCount > 0) {
        return {
          ok: false,
          reason: `This category is used by ${usageCount} transaction${
            usageCount === 1 ? '' : 's'
          }. Reassign or delete those transactions first.`,
        }
      }

      setState((previous) => ({
        ...previous,
        categories: previous.categories.filter((item) => item.id !== id),
        budgets: previous.budgets.map((budget) => ({
          ...budget,
          categoryLimits: budget.categoryLimits.filter(
            (limit) => limit.categoryId !== id,
          ),
        })),
      }))

      return { ok: true }
    },
    [state.categories, state.transactions],
  )

  const saveBudget = useCallback((input: BudgetInput) => {
    setState((previous) => {
      const budget: Budget = {
        month: input.month,
        totalLimit: input.totalLimit,
        categoryLimits: input.categoryLimits,
        isDemo: false,
      }
      const exists = previous.budgets.some((item) => item.month === input.month)
      const budgets = exists
        ? previous.budgets.map((item) => (item.month === input.month ? budget : item))
        : [...previous.budgets, budget]

      return {
        ...previous,
        budgets: budgets.sort((a, b) => a.month.localeCompare(b.month)),
      }
    })
  }, [])

  const deleteBudget = useCallback((month: string) => {
    setState((previous) => ({
      ...previous,
      budgets: previous.budgets.filter((budget) => budget.month !== month),
    }))
  }, [])

  const updateSettings = useCallback((settings: Partial<Settings>) => {
    setState((previous) => ({
      ...previous,
      settings: { ...previous.settings, ...settings },
    }))
  }, [])

  const clearDemoData = useCallback(() => {
    setState((previous) => ({
      ...previous,
      transactions: previous.transactions.filter((transaction) => !transaction.isDemo),
      budgets: previous.budgets.filter((budget) => !budget.isDemo),
    }))
  }, [])

  const loadDemoData = useCallback((): DemoLoadResult => {
    if (state.transactions.some((transaction) => transaction.isDemo)) {
      return { transactionsAdded: 0, budgetAdded: false }
    }

    const seed = createDemoSeed(state.budgets)
    setState((previous) => ({
      ...previous,
      transactions: [...seed.transactions, ...previous.transactions].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
      ),
      budgets: [...previous.budgets, ...seed.budgets],
    }))

    return {
      transactionsAdded: seed.transactions.length,
      budgetAdded: seed.budgets.length > 0,
    }
  }, [state.budgets, state.transactions])

  const clearAllData = useCallback(() => {
    setState((previous) => ({
      version: DATA_VERSION,
      transactions: [],
      categories: DEFAULT_CATEGORIES,
      budgets: [],
      settings: previous.settings,
    }))
  }, [])

  const value = useMemo(
    () => ({
      state,
      transactions: state.transactions,
      categories: state.categories,
      budgets: state.budgets,
      settings: state.settings,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      deleteCategory,
      saveBudget,
      deleteBudget,
      updateSettings,
      clearDemoData,
      loadDemoData,
      clearAllData,
    }),
    [
      state,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      deleteCategory,
      saveBudget,
      deleteBudget,
      updateSettings,
      clearDemoData,
      loadDemoData,
      clearAllData,
    ],
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}
