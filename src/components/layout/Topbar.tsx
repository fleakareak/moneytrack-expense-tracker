import { CalendarDays, Menu, Moon, Plus, Sun } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useFinance } from '@/hooks/useFinance'
import { useUI } from '@/hooks/useUI'
import { formatDate, getTodayISO } from '@/lib/date'
import { getPageMeta } from '@/lib/navigation'

interface TopbarProps {
  onOpenNavigation: () => void
}

export function Topbar({ onOpenNavigation }: TopbarProps) {
  const location = useLocation()
  const page = getPageMeta(location.pathname)
  const { settings, updateSettings } = useFinance()
  const { openTransactionModal } = useUI()
  const isDark = settings.theme === 'dark'

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="flex h-[68px] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenNavigation}
          className="icon-btn shrink-0 border-transparent bg-transparent lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-bold tracking-tight text-content sm:text-lg">
            {page.label}
          </h1>
          <p className="hidden truncate text-xs text-muted sm:block">{page.description}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="hidden items-center gap-1.5 rounded-lg border border-line bg-surface-muted px-2.5 py-1.5 text-[11px] font-medium text-muted xl:inline-flex">
            <CalendarDays size={13} aria-hidden="true" />
            {formatDate(getTodayISO())}
          </span>

          <button
            type="button"
            onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
            className="icon-btn"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <Button
            icon={Plus}
            size="sm"
            onClick={() => openTransactionModal()}
            className="sm:h-10 sm:px-4 sm:text-sm"
          >
            <span className="hidden sm:inline">Add Transaction</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
