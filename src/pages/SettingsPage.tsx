import {
  Check,
  Coins,
  Database,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { CURRENCIES, getCurrency } from '@/constants/currencies'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import { formatCurrency, formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { ThemeMode } from '@/types'

const THEMES: Array<{
  value: ThemeMode
  label: string
  description: string
  icon: typeof Sun
}> = [
  {
    value: 'light',
    label: 'Light',
    description: 'Bright and airy',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'Easy on the eyes',
    icon: Moon,
  },
]

export default function SettingsPage() {
  const {
    transactions,
    categories,
    budgets,
    settings,
    updateSettings,
    clearDemoData,
    loadDemoData,
    clearAllData,
  } = useFinance()
  const { addToast } = useToast()

  const [isClearDemoOpen, setIsClearDemoOpen] = useState(false)
  const [isClearAllOpen, setIsClearAllOpen] = useState(false)

  const demoTransactionCount = transactions.filter(
    (transaction) => transaction.isDemo,
  ).length
  const demoBudgetCount = budgets.filter((budget) => budget.isDemo).length
  const customCategoryCount = categories.filter((category) => category.isCustom).length
  const currency = getCurrency(settings.currency)

  const handleClearDemo = () => {
    clearDemoData()
    setIsClearDemoOpen(false)
    addToast('Sample data cleared. Your own records were left untouched.')
  }

  const handleClearAll = () => {
    clearAllData()
    setIsClearAllOpen(false)
    addToast('All financial data has been cleared.', 'info')
  }

  const handleLoadDemo = () => {
    const result = loadDemoData()
    if (result.transactionsAdded > 0) {
      addToast(`Loaded ${result.transactionsAdded} sample transactions.`)
    } else {
      addToast('Sample data is already loaded.', 'info')
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <SectionHeader
            title="Appearance"
            subtitle="Choose the theme that feels right for you."
          />
          <div className="mt-4 grid grid-cols-2 gap-3">
            {THEMES.map((theme) => {
              const Icon = theme.icon
              const isActive = settings.theme === theme.value
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => updateSettings({ theme: theme.value })}
                  aria-pressed={isActive}
                  className={cn(
                    'rounded-xl border p-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500',
                    isActive
                      ? 'border-emerald-400 ring-2 ring-emerald-500/15 dark:border-emerald-500/50'
                      : 'border-line hover:border-line-strong hover:bg-surface-muted/50',
                  )}
                >
                  <div
                    className={cn(
                      'relative h-24 overflow-hidden rounded-lg border p-2',
                      theme.value === 'light'
                        ? 'border-slate-200 bg-slate-100'
                        : 'border-slate-700 bg-slate-950',
                    )}
                  >
                    <div className="flex h-full gap-1.5">
                      <div
                        className={cn(
                          'w-1/4 rounded-md',
                          theme.value === 'light' ? 'bg-slate-900' : 'bg-slate-800',
                        )}
                      />
                      <div className="flex-1 space-y-1.5">
                        <div className="flex gap-1.5">
                          <div
                            className={cn(
                              'h-5 flex-1 rounded',
                              theme.value === 'light' ? 'bg-white' : 'bg-slate-800',
                            )}
                          />
                          <div className="h-5 w-5 rounded bg-emerald-300" />
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div
                            className={cn(
                              'h-8 rounded',
                              theme.value === 'light' ? 'bg-white' : 'bg-slate-900',
                            )}
                          />
                          <div
                            className={cn(
                              'h-8 rounded',
                              theme.value === 'light' ? 'bg-white' : 'bg-slate-900',
                            )}
                          />
                        </div>
                        <div
                          className={cn(
                            'h-4 rounded',
                            theme.value === 'light' ? 'bg-white' : 'bg-slate-900',
                          )}
                        />
                      </div>
                    </div>
                  </div>
                  <span className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-content">
                      <Icon size={14} aria-hidden="true" />
                      {theme.label}
                    </span>
                    {isActive ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-300 text-emerald-900">
                        <Check size={12} aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted">{theme.description}</span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Your theme is saved on this device and applied automatically next time.
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <SectionHeader
            title="Currency"
            subtitle="All balances, budgets, and charts use this currency."
          />
          <div className="mt-4">
            <label htmlFor="currency-select" className="label">
              Preferred currency
            </label>
            <select
              id="currency-select"
              value={settings.currency}
              onChange={(event) => updateSettings({ currency: event.target.value })}
              className="input"
            >
              {CURRENCIES.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.symbol} · {option.code} — {option.name}
                </option>
              ))}
            </select>
            <p className="hint">
              Philippine Peso (PHP ₱) is the default. Changing currency updates
              formatting only and does not convert past amounts.
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-muted/60 px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                Format preview
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-content tabular-nums">
                {formatCurrency(12450.75, settings.currency)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                {currency.name} · {currency.code}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              {currency.symbol}
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5 sm:p-6 lg:col-span-2">
          <SectionHeader
            title="Data & privacy"
            subtitle="MoneyTrack keeps your records in this browser using local storage."
          />

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Transactions', value: formatNumber(transactions.length) },
              { label: 'Categories', value: formatNumber(categories.length) },
              { label: 'Budgets', value: formatNumber(budgets.length) },
              { label: 'Custom tags', value: formatNumber(customCategoryCount) },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-line bg-surface-muted/50 px-3 py-2.5"
              >
                <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-base font-bold text-content tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-line bg-surface-muted/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400">
                <Sparkles size={16} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-content">Sample data</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                  {demoTransactionCount > 0
                    ? `${demoTransactionCount} demo transactions and ${demoBudgetCount} demo budget${
                        demoBudgetCount === 1 ? '' : 's'
                      } loaded.`
                    : 'No demo records are currently loaded.'}
                </p>
              </div>
            </div>
            {demoTransactionCount > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                icon={Trash2}
                onClick={() => setIsClearDemoOpen(true)}
                className="shrink-0"
              >
                Clear demo data
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                icon={Sparkles}
                onClick={handleLoadDemo}
                className="shrink-0"
              >
                Load sample data
              </Button>
            )}
          </div>

          <div className="mt-3 flex items-start gap-2.5 rounded-lg px-1 py-1">
            <ShieldCheck
              size={15}
              className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <p className="text-[11px] leading-relaxed text-muted">
              No accounts, servers, or uploads. Clearing your browser storage will also
              remove your MoneyTrack records.
            </p>
          </div>
        </section>

        <section className="card border-rose-200/80 p-5 sm:p-6 dark:border-rose-500/20">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
            <Trash2 size={19} aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-base font-semibold tracking-tight text-content">
            Danger zone
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Permanently remove every transaction, category limit, and monthly budget.
            Your theme and currency preferences are kept.
          </p>
          <Button
            variant="danger"
            icon={Trash2}
            className="mt-4 w-full"
            onClick={() => setIsClearAllOpen(true)}
          >
            Clear all data
          </Button>
          <p className="mt-2 text-center text-[10px] text-muted">
            This action cannot be undone.
          </p>
        </section>
      </div>

      <section className="card p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Wallet size={19} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-content">MoneyTrack</p>
              <p className="mt-0.5 text-xs text-muted">
                A private, local-first expense tracker · Version 1.0
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-2.5 py-1 text-[10px] font-medium text-muted">
              <Database size={11} aria-hidden="true" />
              Local storage
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-2.5 py-1 text-[10px] font-medium text-muted">
              <Coins size={11} aria-hidden="true" />
              {settings.currency}
            </span>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={isClearDemoOpen}
        title="Clear demo data?"
        description="All sample transactions and sample budgets will be removed. Your own transactions, custom categories, real budgets, and settings will stay."
        confirmLabel="Clear sample data"
        onConfirm={handleClearDemo}
        onCancel={() => setIsClearDemoOpen(false)}
      />

      <ConfirmDialog
        open={isClearAllOpen}
        title="Clear all MoneyTrack data?"
        description="Every transaction, custom category, and budget will be permanently deleted. Default categories and your appearance and currency preferences will remain. This cannot be undone."
        confirmLabel="Delete everything"
        onConfirm={handleClearAll}
        onCancel={() => setIsClearAllOpen(false)}
      />
    </div>
  )
}
