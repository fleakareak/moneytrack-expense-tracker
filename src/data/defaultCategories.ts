import type { Category } from '@/types'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-food', name: 'Food', type: 'expense', color: '#667036', icon: 'utensils' },
  {
    id: 'cat-transportation',
    name: 'Transportation',
    type: 'expense',
    color: '#208f89',
    icon: 'car',
  },
  {
    id: 'cat-shopping',
    name: 'Shopping',
    type: 'expense',
    color: '#8d9740',
    icon: 'shopping-bag',
  },
  { id: 'cat-bills', name: 'Bills', type: 'expense', color: '#3a8660', icon: 'receipt' },
  {
    id: 'cat-entertainment',
    name: 'Entertainment',
    type: 'expense',
    color: '#2fb4ad',
    icon: 'film',
  },
  {
    id: 'cat-education',
    name: 'Education',
    type: 'expense',
    color: '#a29132',
    icon: 'graduation-cap',
  },
  { id: 'cat-health', name: 'Health', type: 'expense', color: '#b44c40', icon: 'heart-pulse' },
  { id: 'cat-others', name: 'Others', type: 'expense', color: '#829787', icon: 'shapes' },
  {
    id: 'cat-salary',
    name: 'Salary',
    type: 'income',
    color: '#2f955e',
    icon: 'briefcase',
  },
  {
    id: 'cat-allowance',
    name: 'Allowance',
    type: 'income',
    color: '#3a8660',
    icon: 'piggy-bank',
  },
  {
    id: 'cat-freelance',
    name: 'Freelance',
    type: 'income',
    color: '#3b8c7e',
    icon: 'laptop',
  },
  {
    id: 'cat-business',
    name: 'Business',
    type: 'income',
    color: '#8d9740',
    icon: 'store',
  },
  {
    id: 'cat-income-others',
    name: 'Others',
    type: 'income',
    color: '#667036',
    icon: 'shapes',
  },
]

export const DEFAULT_EXPENSE_CATEGORIES = DEFAULT_CATEGORIES.filter(
  (category) => category.type === 'expense',
)

export const DEFAULT_INCOME_CATEGORIES = DEFAULT_CATEGORIES.filter(
  (category) => category.type === 'income',
)
