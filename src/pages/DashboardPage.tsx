import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  ChartLine,
  Plus,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { CategoryDonutChart } from '@/components/charts/CategoryDonutChart'
import { IncomeExpenseChart } from '@/components/charts/IncomeExpenseChart'
import { BudgetSnapshot } from '@/components/dashboard/BudgetSnapshot'
import { MonthAtAGlance } from '@/components/dashboard/MonthAtAGlance'
import { RecentTransactions } from '@/components/dashboard/RecentTransactions'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatCard } from '@/components/ui/StatCard'
import { TrendBadge } from '@/components/ui/TrendBadge'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import { useUI } from '@/hooks/useUI'
import {
  currentMonthKey,
  daysInMonth,
  formatMonth,
  lastNMonthKeys,
  shiftMonth,
} from '@/lib/date'
import {
  getBudgetForMonth,
  getBudgetUsage,
  getCategorySpending,
  getMonthTransactions,
  getMonthlySeries,
  getPercentChange,
  getTotals,
  sortTransactions,
} from '@/lib/finance'
import { formatCurrency, formatPercent } from '@/lib/format'

export default function DashboardPage() {
  const {
    transactions,
    categories,
    budgets,
    settings,
    loadDemoData,
  } = useFinance()
  const { openTransactionModal } = useUI()
  const { addToast } = useToast()

  const monthKey = currentMonthKey()
  const previousMonthKey = shiftMonth(monthKey, -1)
  const monthLabel = formatMonth(monthKey)

  const monthTransactions = getMonthTransactions(transactions, monthKey)
  const previousMonthTransactions = getMonthTransactions(transactions, previousMonthKey)
  const monthTotals = getTotals(monthTransactions)
  const allTimeTotals = getTotals(transactions)

  const monthlySeries = getMonthlySeries(transactions, lastNMonthKeys(6))
  const categorySpending = getCategorySpending(monthTransactions, categories)
  const budget = getBudgetForMonth(budgets, monthKey)
  const budgetUsage = getBudgetUsage(budget, transactions, categories)
  const recentTransactions = sortTransactions(transactions, 'newest').slice(0, 6)
  const hasDemoData = transactions.some((transaction) => transaction.isDemo)
  const elapsedDays = Math.min(new Date().getDate(), daysInMonth(monthKey))
  const previousMonthComparableTransactions = previousMonthTransactions.filter(
    (transaction) => Number(transaction.date.slice(8, 10)) <= elapsedDays,
  )
  const previousMonthComparableTotals = getTotals(previousMonthComparableTransactions)

  const handleLoadDemo = () => {
    const result = loadDemoData()
    if (result.transactionsAdded > 0) {
      addToast(
        `Loaded ${result.transactionsAdded} sample transactions for your dashboard.`,
      )
    } else {
      addToast('Sample data is already loaded.', 'info')
    }
  }

  if (transactions.length === 0) {
    return (
      <div>
        <div className="card relative overflow-hidden p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-emerald-100/70 blur-3xl dark:bg-emerald-500/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-sky-100/60 blur-3xl dark:bg-sky-500/[0.07]"
          />
          <div className="relative max-w-2xl">
            <Badge tone="green" className="px-3 py-1">
              <Sparkles size={12} aria-hidden="true" />
              Ready when you are
            </Badge>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-content sm:text-3xl">
              Your money, clearly tracked.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
              Add your first transaction to see your balance, spending chart, and budget
              health come to life. Everything is saved privately in this browser.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button icon={Plus} size="lg" onClick={() => openTransactionModal()}>
                Add your first transaction
              </Button>
              <Button
                variant="secondary"
                size="lg"
                icon={Sparkles}
                onClick={handleLoadDemo}
              >
                Load sample data
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-content">Three simple steps</h3>
          <span className="text-[11px] text-muted">About a minute to set up</span>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '1',
              icon: Wallet,
              title: 'Add your transactions',
              text: 'Log what comes in and what goes out.',
            },
            {
              step: '2',
              icon: Target,
              title: 'Set a monthly budget',
              text: 'Choose a limit and let progress update automatically.',
            },
            {
              step: '3',
              icon: ChartLine,
              title: 'Review your reports',
              text: 'See where your money went and adjust as you go.',
            },
          ].map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <Icon size={19} aria-hidden="true" />
                  </div>
                  <span className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                    Step {feature.step}
                  </span>
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-content">
                  {feature.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{feature.text}</p>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div>
      {hasDemoData ? (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 dark:border-sky-500/20 dark:bg-sky-500/[0.06]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400">
            <Sparkles size={15} aria-hidden="true" />
          </span>
          <p className="min-w-[200px] flex-1 text-xs leading-relaxed text-sky-900 sm:text-[13px] dark:text-sky-200">
            <span className="font-semibold">You're exploring sample data.</span> Add your
            own transactions anytime, or manage the samples in Settings.
          </p>
          <Link
            to="/settings"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-sky-500/10"
          >
            Manage sample data
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total balance"
          value={formatCurrency(allTimeTotals.balance, settings.currency)}
          icon={Wallet}
          featured
          supporting={
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <ArrowDownLeft size={11} aria-hidden="true" />
                {formatCurrency(allTimeTotals.income, settings.currency, {
                  compact: true,
                })}{' '}
                in
              </span>
              <span className="inline-flex items-center gap-1 text-rose-300">
                <ArrowUpRight size={11} aria-hidden="true" />
                {formatCurrency(allTimeTotals.expenses, settings.currency, {
                  compact: true,
                })}{' '}
                out
              </span>
              <span className="text-slate-400">all time</span>
            </div>
          }
        />

        <StatCard
          label="Income this month"
          value={formatCurrency(monthTotals.income, settings.currency)}
          icon={ArrowDownLeft}
          tone="emerald"
          supporting={
            <TrendBadge
              change={getPercentChange(
                monthTotals.income,
                previousMonthComparableTotals.income,
              )}
              goodWhen="up"
              label="vs same time last month"
            />
          }
        />

        <StatCard
          label="Expenses this month"
          value={formatCurrency(monthTotals.expenses, settings.currency)}
          icon={ArrowUpRight}
          tone="rose"
          supporting={
            <TrendBadge
              change={getPercentChange(
                monthTotals.expenses,
                previousMonthComparableTotals.expenses,
              )}
              goodWhen="down"
              label="vs same time last month"
            />
          }
        />

        <StatCard
          label="Budget left"
          value={
            budgetUsage
              ? formatCurrency(budgetUsage.remaining, settings.currency)
              : 'Not set'
          }
          icon={Target}
          tone={budgetUsage?.status === 'over' ? 'rose' : 'amber'}
          supporting={
            budgetUsage ? (
              <div>
                <ProgressBar
                  value={budgetUsage.percentage}
                  status={budgetUsage.status}
                  size="sm"
                  label="Monthly budget usage"
                />
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
                  <span>{formatPercent(budgetUsage.percentage, 0)} used</span>
                  <span>
                    {budgetUsage.status === 'over'
                      ? 'Over limit'
                      : `of ${formatCurrency(budgetUsage.totalLimit, settings.currency, {
                          compact: true,
                        })}`}
                  </span>
                </div>
              </div>
            ) : (
              <span>
                Set a monthly budget to track this.{' '}
                <Link
                  to="/budgets"
                  className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  Set budget
                </Link>
              </span>
            )
          }
        />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 sm:p-6 lg:col-span-2">
          <SectionHeader
            title="Income vs. expenses"
            subtitle="The last six months at a glance"
            action={
              <Link
                to="/reports"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
              >
                View report
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-4">
            <IncomeExpenseChart
              data={monthlySeries}
              currency={settings.currency}
              height={278}
            />
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <SectionHeader title="Where your money went" subtitle={monthLabel} />
          <div className="mt-4">
            <CategoryDonutChart
              data={categorySpending}
              currency={settings.currency}
              height={190}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid items-start gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentTransactions
            transactions={recentTransactions}
            categories={categories}
            currency={settings.currency}
            onEdit={openTransactionModal}
          />
        </div>
        <BudgetSnapshot
          usage={budgetUsage}
          monthLabel={monthLabel}
          currency={settings.currency}
        />
      </div>

      <div className="mt-4">
        <MonthAtAGlance
          transactions={monthTransactions}
          income={monthTotals.income}
          expenses={monthTotals.expenses}
          currency={settings.currency}
          elapsedDays={elapsedDays}
          monthLabel={monthLabel}
        />
      </div>
    </div>
  )
}
