import {
  ArrowLeftRight,
  ChartLine,
  LayoutDashboard,
  Settings,
  Tags,
  Target,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  description: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Track',
    items: [
      {
        label: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
        description: 'Your money at a glance.',
      },
      {
        label: 'Transactions',
        path: '/transactions',
        icon: ArrowLeftRight,
        description: 'Find and manage every income and expense.',
      },
    ],
  },
  {
    label: 'Plan',
    items: [
      {
        label: 'Budgets',
        path: '/budgets',
        icon: Target,
        description: 'Set monthly limits and see what is left to spend.',
      },
      {
        label: 'Reports',
        path: '/reports',
        icon: ChartLine,
        description: 'Understand your income, spending, and savings.',
      },
    ],
  },
  {
    label: 'Organize',
    items: [
      {
        label: 'Categories',
        path: '/categories',
        icon: Tags,
        description: 'Group your income and expenses in a way that makes sense.',
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        description: 'Choose your preferences and manage your data.',
      },
    ],
  },
]

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items)

export function getPageMeta(pathname: string): NavItem {
  const item = NAV_ITEMS.find((navItem) => navItem.path === pathname)
  return (
    item ?? {
      label: 'Page not found',
      path: pathname,
      icon: LayoutDashboard,
      description: 'This page could not be found.',
    }
  )
}
