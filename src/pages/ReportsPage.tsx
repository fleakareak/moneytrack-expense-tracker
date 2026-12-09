import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarCheck,
  ChartLine,
  ChevronLeft,
  ChevronRight,
  Percent,
  PiggyBank,
  Plus,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { CategoryDonutChart } from '@/components/charts/CategoryDonutChart'
import { IncomeExpenseChart } from '@/components/charts/IncomeExpenseChart'
import { MonthlySummaryTable } from '@/components/reports/MonthlySummaryTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { EmptyState } from '@/components/ui/EmptyState'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatCard } from '@/components/ui/StatCard'
import { TrendBadge } from '@/components/ui/TrendBadge'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import { useUI } from '@/hooks/useUI'
import {
  currentMonthKey,
  formatMonth,
  getTodayISO,
  getYear,
  lastNMonthKeys,
  monthsInYear,
  shiftMonth,
} from '@/lib/date'
import {
  getCategorySpending,
  getMonthTransactions,
  getMonthlySeries,
  getPercentChange,
  getSavingsRate,
  getTotals,
  getYearTransactions,
} from '@/lib/finance'
import { formatCurrency, formatPercent } from '@/lib/format'

type ReportMode = 'monthly' | 'yearly'

export default function ReportsPage() {
  const {
    transactions,
    categories,
    settings,
    loadDemoData,
  } = useFinance()
  const { openTransactionModal } = useUI()
  const { addToast } = useToast()

  const [mode, setMode] = useState<ReportMode>('monthly')
  const [monthKey, setMonthKey] = useState(currentMonthKey())

  const selectedYear = getYear(monthKey)
  const currentYear = getYear(currentMonthKey())

  const periodTransactions =
    mode === 'monthly'
      ? getMonthTransactions(transactions, monthKey)
      : getYearTransactions(transactions, selectedYear)
  const periodTotals = getTotals(periodTransactions)

  const previousTransactions =
    mode === 'monthly'
      ? getMonthTransactions(transactions, shiftMonth(monthKey, -1))
      : getYearTransactions(transactions, selectedYear - 1)
  const isMonthToDate = mode === 'monthly' && monthKey === currentMonthKey()
  const comparablePreviousTransactions = isMonthToDate
    ? previousTransactions.filter(
        (transaction) =>
          Number(transaction.date.slice(8, 10)) <=
          Number(getTodayISO().slice(8, 10)),
      )
    : previousTransactions
  const previousTotals = getTotals(comparablePreviousTransactions)

  const chartMonths =
    mode === 'monthly' ? lastNMonthKeys(6, monthKey) : monthsInYear(selectedYear)
  const series = getMonthlySeries(transactions, chartMonths)
  const categorySpending = getCategorySpending(periodTransactions, categories)
  const savingsRate = getSavingsRate(periodTotals.income, periodTotals.expenses)
  const periodLabel =
    mode === 'monthly' ? formatMonth(monthKey) : String(selectedYear)
  const comparisonLabel = isMonthToDate
    ? 'vs same time last month'
    : mode === 'monthly'
      ? 'vs previous month'
      : 'vs previous year'
  const netChange = getPercentChange(periodTotals.balance, previousTotals.balance)

  const isCurrentPeriod =
    mode === 'monthly' ? monthKey === currentMonthKey() : selectedYear === currentYear

  const highlightMonth =
    mode === 'yearly' && getYear(monthKey) === selectedYear
      ? monthKey
      : mode === 'monthly'
        ? monthKey
        : undefined

  const topCategory = categorySpending[0]
  const cashflowBadge =
    periodTotals.balance > 0
      ? { tone: 'green' as const, label: 'Surplus' }
      : periodTotals.balance < 0
        ? { tone: 'red' as const, label: 'Deficit' }
        : { tone: 'slate' as const, label: 'Balanced' }

  const handleNavigate = (direction: -1 | 1) => {
    setMonthKey((previous) =>
      mode === 'monthly'
        ? shiftMonth(previous, direction)
        : shiftMonth(previous, direction * 12),
    )
  }

  const handleModeChange = (nextMode: ReportMode) => {
    setMode(nextMode)
  }

  const handleLoadDemo = () => {
    const result = loadDemoData()
    if (result.transactionsAdded > 0) {
      addToast(`Loaded ${result.transactionsAdded} sample transactions.`)
    } else {
      addToast('Sample data is already loaded.', 'info')
    }
  }

  const noCategoryData =
    categorySpending.length === 0 ? (
      <EmptyState
        icon={ChartLine}
        title="No expenses to analyze"
        description={
          periodTotals.income > 0
            ? 'This period has income but no expenses recorded yet.'
            : 'Add expenses in this period to see a category breakdown.'
        }
        compact
      />
    ) : null

  if (transactions.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={ChartLine}
          title="No data to report yet"
          description="Your monthly summaries, income comparisons, and category analysis will appear once you start tracking transactions."
          action={
            <>
              <Button icon={Plus} onClick={() => openTransactionModal()}>
                Add transaction
              </Button>
              <Button variant="secondary" icon={Sparkles} onClick={handleLoadDemo}>
                Load sample data
              </Button>
            </>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Report period"
          className="inline-flex w-fit rounded-xl border border-line bg-surface p-1 shadow-xs"
        >
          {(['monthly', 'yearly'] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={mode === option}
              onClick={() => handleModeChange(option)}
              className={`rounded-lg px-4 py-2 text-[13px] font-semibold capitalize transition ${
                mode === option
                  ? 'bg-surface-muted text-content shadow-xs'
                  : 'text-muted hover:text-content'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="icon-btn"
            onClick={() => handleNavigate(-1)}
            aria-label={mode === 'monthly' ? 'Previous month' : 'Previous year'}
          >
            <ChevronLeft size={17} />
          </button>
          <div className="min-w-[140px] px-1 text-center">
            <p className="text-sm font-bold text-content">{periodLabel}</p>
            <p className="text-[10px] font-medium tracking-wide text-muted uppercase">
              {mode === 'monthly' ? 'Monthly report' : 'Yearly report'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => handleNavigate(1)}
            aria-label={mode === 'monthly' ? 'Next month' : 'Next year'}
          >
            <ChevronRight size={17} />
          </button>
          {!isCurrentPeriod ? (
            <Button
              variant="ghost"
              size="sm"
              icon={CalendarCheck}
              onClick={() => setMonthKey(currentMonthKey())}
              className="ml-1"
            >
              Current
            </Button>
          ) : null}
        </div>
      </div>

      {periodTransactions.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ChartLine}
            title={`No activity in ${periodLabel}`}
            description="There are no transactions in this reporting period. Add a record or jump back to the current period."
            action={
              <>
                <Button icon={Plus} onClick={() => openTransactionModal()}>
                  Add transaction
                </Button>
                {!isCurrentPeriod ? (
                  <Button
                    variant="secondary"
                    icon={CalendarCheck}
                    onClick={() => setMonthKey(currentMonthKey())}
                  >
                    Go to current {mode === 'monthly' ? 'month' : 'year'}
                  </Button>
                ) : null}
              </>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total income"
              value={formatCurrency(periodTotals.income, settings.currency)}
              icon={ArrowDownLeft}
              tone="emerald"
              supporting={
                <TrendBadge
                  change={getPercentChange(periodTotals.income, previousTotals.income)}
                  goodWhen="up"
                  label={comparisonLabel}
                />
              }
            />
            <StatCard
              label="Total expenses"
              value={formatCurrency(periodTotals.expenses, settings.currency)}
              icon={ArrowUpRight}
              tone="rose"
              supporting={
                <TrendBadge
                  change={getPercentChange(periodTotals.expenses, previousTotals.expenses)}
                  goodWhen="down"
                  label={comparisonLabel}
                />
              }
            />
            <StatCard
              label="Net savings"
              value={formatCurrency(periodTotals.balance, settings.currency)}
              icon={PiggyBank}
              tone={periodTotals.balance >= 0 ? 'sky' : 'rose'}
              supporting={
                <TrendBadge
                  change={netChange}
                  goodWhen="up"
                  label={comparisonLabel}
                />
              }
            />
            <StatCard
              label="Savings rate"
              value={
                periodTotals.income > 0 ? formatPercent(savingsRate, 1) : '—'
              }
              icon={Percent}
              tone="violet"
              supporting={
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      periodTotals.income === 0
                        ? 'bg-slate-400'
                        : savingsRate >= 20
                          ? 'bg-emerald-500'
                          : savingsRate >= 0
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                    }`}
                  />
                  {periodTotals.income === 0
                    ? 'No income in this period'
                    : savingsRate >= 20
                      ? 'At or above a 20% target'
                      : savingsRate >= 0
                        ? 'Below a 20% savings target'
                        : 'Spending exceeds income'}
                </span>
              }
            />
          </div>

          <div className="card p-5 sm:p-6">
            <SectionHeader
              title={mode === 'monthly' ? 'Income vs. expenses' : 'Yearly cash flow'}
              subtitle={
                mode === 'monthly'
                  ? `Six months ending ${formatMonth(monthKey)}`
                  : `${selectedYear} month by month, with net savings`
              }
              action={
                <Badge tone={cashflowBadge.tone} dot>
                  {cashflowBadge.label}
                </Badge>
              }
            />
            <div className="mt-4">
              <IncomeExpenseChart
                data={series}
                currency={settings.currency}
                height={300}
                showNetLine={mode === 'yearly'}
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <div className="card p-5 sm:p-6 lg:col-span-2">
              <SectionHeader
                title="Spending by category"
                subtitle={periodLabel}
              />
              <div className="mt-4">
                <CategoryDonutChart
                  data={categorySpending}
                  currency={settings.currency}
                  height={215}
                  maxSlices={6}
                  showLegend={false}
                  centerLabel="Total spent"
                />
              </div>
              {topCategory ? (
                <p className="mt-3 rounded-lg bg-surface-muted px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                  <span className="font-semibold text-content">
                    {topCategory.category.name}
                  </span>{' '}
                  is your largest expense category at{' '}
                  <span className="font-semibold text-content">
                    {formatPercent(topCategory.percentage, 1)}
                  </span>{' '}
                  of spending.
                </p>
              ) : null}
            </div>

            <div className="card p-5 sm:p-6 lg:col-span-3">
              <SectionHeader
                title="Category analysis"
                subtitle={
                  categorySpending.length > 0
                    ? `${categorySpending.length} categor${
                        categorySpending.length === 1 ? 'y' : 'ies'
                      } with spending · ${periodLabel}`
                    : 'No spending in this period'
                }
              />
              {noCategoryData}
              {categorySpending.length > 0 ? (
                <ul className="mt-4 max-h-[330px] space-y-3.5 overflow-y-auto pr-1">
                  {categorySpending.map((item) => (
                    <li key={item.category.id}>
                      <div className="flex items-center gap-2.5">
                        <CategoryIcon category={item.category} size="xs" />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-content">
                          {item.category.name}
                        </span>
                        <span className="text-[11px] text-muted tabular-nums">
                          {item.count} tx
                        </span>
                        <span className="w-9 text-right text-[11px] font-semibold text-muted tabular-nums">
                          {formatPercent(item.percentage, 0)}
                        </span>
                        <span className="w-24 text-right text-xs font-semibold text-content tabular-nums">
                          {formatCurrency(item.total, settings.currency, {
                            compact: item.total >= 100000,
                          })}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-[width] duration-500"
                          style={{
                            width: `${Math.min(item.percentage, 100)}%`,
                            backgroundColor: item.category.color,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <SectionHeader
                title="Monthly breakdown"
                subtitle={
                  mode === 'monthly'
                    ? 'A six-month recap ending with the selected month'
                    : `Every month in ${selectedYear}`
                }
                action={
                  <span className="hidden text-[11px] text-muted sm:block">
                    {formatCurrency(periodTotals.income, settings.currency)} income ·{' '}
                    {formatCurrency(periodTotals.expenses, settings.currency)} expenses
                  </span>
                }
              />
            </div>
            <MonthlySummaryTable
              points={series}
              currency={settings.currency}
              highlightMonth={highlightMonth}
              onSelectMonth={(month) => {
                setMonthKey(month)
                setMode('monthly')
              }}
            />
          </div>
        </>
      )}
    </div>
  )
}
