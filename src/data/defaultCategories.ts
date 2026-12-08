import type { Category } from '@/types'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-food', name: 'Food', type: 'expense', color: '#f97316', icon: 'utensils' },
  {
    id: 'cat-transportation',
    name: 'Transportation',
    type: 'expense',
    color: '#3b82f6',
    icon: 'car',
  },
  {
    id: 'cat-shopping',
    name: 'Shopping',
    type: 'expense',
    color: '#ec4899',
    icon: 'shopping-bag',
  },
  { id: 'cat-bills', name: 'Bills', type: 'expense', color: '#8b5cf6', icon: 'receipt' },
  {
    id: 'cat-entertainment',
    name: 'Entertainment',
    type: 'expense',
    color: '#06b6d4',
    icon: 'film',
  },
  {
    id: 'cat-education',
    name: 'Education',
    type: 'expense',
    color: '#eab308',
    icon: 'graduation-cap',
  },
  { id: 'cat-health', name: 'Health', type: 'expense', color: '#ef4444', icon: 'heart-pulse' },
  { id: 'cat-others', name: 'Others', type: 'expense', color: '#64748b', icon: 'shapes' },
  {
    id: 'cat-salary',
    name: 'Salary',
    type: 'income',
    color: '#10b981',
    icon: 'briefcase',
  },
  {
    id: 'cat-allowance',
    name: 'Allowance',
    type: 'income',
    color: '#14b8a6',
    icon: 'piggy-bank',
  },
  {
    id: 'cat-freelance',
    name: 'Freelance',
    type: 'income',
    color: '#0ea5e9',
    icon: 'laptop',
  },
  {
    id: 'cat-business',
    name: 'Business',
    type: 'income',
    color: '#8b5cf6',
    icon: 'store',
  },
  {
    id: 'cat-income-others',
    name: 'Others',
    type: 'income',
    color: '#64748b',
    icon: 'shapes',
  },
]

export const DEFAULT_EXPENSE_CATEGORIES = DEFAULT_CATEGORIES.filter(
  (category) => category.type === 'expense',
)

export const DEFAULT_INCOME_CATEGORIES = DEFAULT_CATEGORIES.filter(
  (category) => category.type === 'income',
)
