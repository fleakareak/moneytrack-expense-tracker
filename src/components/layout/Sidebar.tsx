import { ChevronRight, Plus, ShieldCheck, Wallet, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useFinance } from '@/hooks/useFinance'
import { useUI } from '@/hooks/useUI'
import { formatCurrency } from '@/lib/format'
import { currentMonthKey } from '@/lib/date'
import { getBudgetForMonth, getBudgetUsage } from '@/lib/finance'
import { NAV_GROUPS } from '@/lib/navigation'
import { cn } from '@/lib/cn'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { transactions, categories, budgets, settings } = useFinance()
  const { openTransactionModal } = useUI()

  const currentBudget = getBudgetForMonth(budgets, currentMonthKey())
  const usage = getBudgetUsage(currentBudget, transactions, categories)

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col bg-forest-900 transition-transform duration-300 ease-out lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full',
      )}
      aria-label="Main navigation"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-emerald-300/[0.08] via-sky-500/[0.03] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-px bg-white/[0.06]"
      />

      <div className="relative flex h-full flex-col overflow-y-auto px-4 py-5">
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-300 shadow-lg shadow-emerald-300/20">
            <Wallet size={20} className="text-forest-950" strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] leading-tight font-bold tracking-tight text-white">
              MoneyTrack
            </p>
            <p className="mt-0.5 text-[9px] font-semibold tracking-[0.2em] text-slate-500 uppercase">
              Personal finance
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <Button
          icon={Plus}
          onClick={() => openTransactionModal()}
          className="mt-6 w-full"
          size="lg"
        >
          Add Transaction
        </Button>

        <nav className="mt-7 flex-1 space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
                          isActive
                            ? 'bg-emerald-300/[0.13] text-white shadow-xs ring-1 ring-emerald-300/20 ring-inset'
                            : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={17}
                            strokeWidth={2}
                            className={cn(
                              'shrink-0 transition-colors',
                              isActive
                                ? 'text-emerald-300'
                                : 'text-slate-500 group-hover:text-slate-300',
                            )}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                          {isActive ? (
                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-300" />
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <Link
          to="/budgets"
          onClick={onClose}
          className="group mt-6 block rounded-xl border border-white/[0.08] bg-white/[0.035] p-3.5 transition hover:border-white/[0.14] hover:bg-white/[0.06]"
        >
          <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
            <span>Monthly budget</span>
            <ChevronRight
              size={13}
              className="text-slate-500 transition-transform group-hover:translate-x-0.5"
            />
          </div>
          {usage ? (
            <>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-white tabular-nums">
                  {formatCurrency(usage.totalSpent, settings.currency)}
                </span>
                <span className="text-[10px] text-slate-500 tabular-nums">
                  of {formatCurrency(usage.totalLimit, settings.currency, { compact: true })}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={cn(
                    'h-full rounded-full transition-[width] duration-500',
                    usage.status === 'over'
                      ? 'bg-rose-400'
                      : usage.status === 'warning'
                        ? 'bg-amber-400'
                        : 'bg-emerald-300',
                  )}
                  style={{ width: `${Math.min(usage.percentage, 100)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-slate-500">
                {usage.status === 'over'
                  ? `${formatCurrency(Math.abs(usage.remaining), settings.currency)} over budget`
                  : `${Math.max(0, Math.round(100 - usage.percentage))}% remaining this month`}
              </p>
            </>
          ) : (
            <div className="mt-1.5">
              <p className="text-[13px] font-semibold text-slate-200">Set a monthly budget</p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Plan your spending with a limit.
              </p>
            </div>
          )}
        </Link>

        <div className="mt-4 flex items-center gap-2.5 border-t border-white/[0.08] pt-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 to-sky-500 text-[10px] font-bold text-forest-900">
            MT
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-slate-300">
              Personal workspace
            </p>
            <p className="text-[10px] text-slate-500">Stored on this device</p>
          </div>
          <ShieldCheck size={15} className="shrink-0 text-emerald-300/60" aria-hidden="true" />
        </div>
      </div>
    </aside>
  )
}
