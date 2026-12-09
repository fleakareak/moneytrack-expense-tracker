import { DATA_VERSION, STORAGE_KEY } from '@/constants/app'
import { DEFAULT_CATEGORIES } from '@/data/defaultCategories'
import type {
  Budget,
  Category,
  FinanceState,
  Settings,
  Transaction,
  TransactionType,
} from '@/types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isTransactionType(value: unknown): value is TransactionType {
  return value === 'income' || value === 'expense'
}

function isTransaction(value: unknown): value is Transaction {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    isTransactionType(value.type) &&
    typeof value.categoryId === 'string' &&
    typeof value.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    typeof value.createdAt === 'string'
  )
}

function isCategory(value: unknown): value is Category {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isTransactionType(value.type) &&
    typeof value.color === 'string' &&
    typeof value.icon === 'string'
  )
}

function isBudget(value: unknown): value is Budget {
  if (!isRecord(value)) return false
  return (
    typeof value.month === 'string' &&
    /^\d{4}-\d{2}$/.test(value.month) &&
    typeof value.totalLimit === 'number' &&
    Array.isArray(value.categoryLimits)
  )
}

const DEFAULT_CATEGORY_STYLES = new Map(
  DEFAULT_CATEGORIES.map((category) => [category.id, category]),
)

function normalizeState(raw: unknown): FinanceState | null {
  if (!isRecord(raw)) return null

  const transactions = Array.isArray(raw.transactions)
    ? raw.transactions.filter(isTransaction)
    : []
  const categories = Array.isArray(raw.categories)
    ? raw.categories.filter(isCategory).map((category) => {
        const preset = DEFAULT_CATEGORY_STYLES.get(category.id)
        // Keep built-in category colors in sync with the current theme palette.
        return preset
          ? { ...category, color: preset.color, icon: preset.icon }
          : category
      })
    : DEFAULT_CATEGORIES
  const budgets = Array.isArray(raw.budgets)
    ? raw.budgets
        .filter(isBudget)
        .map((budget) => ({
          ...budget,
          categoryLimits: budget.categoryLimits.filter(
            (limit) =>
              isRecord(limit) &&
              typeof limit.categoryId === 'string' &&
              typeof limit.limit === 'number',
          ),
        }))
    : []

  const rawSettings = isRecord(raw.settings) ? raw.settings : {}
  const settings: Settings = {
    currency:
      typeof rawSettings.currency === 'string' ? rawSettings.currency : 'PHP',
    theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
  }

  return {
    version: typeof raw.version === 'number' ? raw.version : DATA_VERSION,
    transactions,
    categories: categories.length > 0 ? categories : DEFAULT_CATEGORIES,
    budgets,
    settings,
  }
}

export function loadState(): FinanceState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return normalizeState(JSON.parse(raw))
  } catch {
    return null
  }
}

export function saveState(state: FinanceState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
