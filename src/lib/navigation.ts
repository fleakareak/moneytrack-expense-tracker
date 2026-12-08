import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  Settings,
  Tags,
  Wallet,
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
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
        description: 'A clear view of your money, budgets, and recent activity.',
      },
      {
        label: 'Transactions',
        path: '/transactions',
        icon: ArrowLeftRight,
        description: 'Search, filter, and manage every income and expense.',
      },
    ],
  },
  {
    label: 'Planning',
    items: [
      {
        label: 'Budgets',
        path: '/budgets',
        icon: Wallet,
        description: 'Set monthly limits and keep your spending on track.',
      },
      {
        label: 'Reports',
        path: '/reports',
        icon: BarChart3,
        description: 'Explore the trends behind your income and spending.',
      },
    ],
  },
  {
    label: 'Manage',
    items: [
      {
        label: 'Categories',
        path: '/categories',
        icon: Tags,
        description: 'Organize income and expenses with categories that fit your life.',
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        description: 'Personalize MoneyTrack and manage your local data.',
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
