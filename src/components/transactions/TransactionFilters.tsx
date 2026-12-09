import { ChevronDown, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { Category, SortOption, TransactionType } from '@/types'

export interface TransactionFilterState {
  search: string
  type: TransactionType | 'all'
  categoryId: string
  fromDate: string
  toDate: string
  sort: SortOption
}

interface TransactionFiltersProps {
  filters: TransactionFilterState
  categories: Category[]
  onChange: (patch: Partial<TransactionFilterState>) => void
  onReset: () => void
  hasActiveFilters: boolean
}

const FILTER_LABEL = 'mb-1.5 block text-xs font-medium text-muted'

export function TransactionFilters({
  filters,
  categories,
  onChange,
  onReset,
  hasActiveFilters,
}: TransactionFiltersProps) {
  const [isPanelOpen, setIsPanelOpen] = useState(false)

  const activeCount =
    Number(filters.type !== 'all') +
    Number(filters.categoryId !== 'all') +
    Number(filters.fromDate !== '') +
    Number(filters.toDate !== '') +
    Number(filters.sort !== 'newest')

  const handleReset = () => {
    onReset()
    setIsPanelOpen(false)
  }

  return (
    <div className="card p-4 sm:p-5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="transaction-search" className="sr-only">
            Search transactions by title
          </label>
          <input
            id="transaction-search"
            type="search"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search by title…"
            className="input pl-10"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            icon={SlidersHorizontal}
            onClick={() => setIsPanelOpen((open) => !open)}
            aria-expanded={isPanelOpen}
            aria-controls="transaction-filter-panel"
            className="h-10 flex-1 sm:flex-none"
          >
            Filters
            {activeCount > 0 ? (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-100 px-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                {activeCount}
              </span>
            ) : null}
            <ChevronDown
              size={14}
              className={cn(
                'ml-0.5 transition-transform duration-200',
                isPanelOpen && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={handleReset}
            disabled={!hasActiveFilters}
            className="h-10"
          >
            Reset
          </Button>
        </div>
      </div>

      {isPanelOpen ? (
        <div
          id="transaction-filter-panel"
          className="animate-fade-in mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 xl:grid-cols-5"
        >
          <div>
            <label htmlFor="filter-type" className={FILTER_LABEL}>
              Type
            </label>
            <select
              id="filter-type"
              value={filters.type}
              onChange={(event) =>
                onChange({ type: event.target.value as TransactionType | 'all' })
              }
              className="input py-2 text-[13px]"
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-category" className={FILTER_LABEL}>
              Category
            </label>
            <select
              id="filter-category"
              value={filters.categoryId}
              onChange={(event) => onChange({ categoryId: event.target.value })}
              className="input py-2 text-[13px]"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.type === 'income' ? 'Income' : 'Expense'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-from" className={FILTER_LABEL}>
              From
            </label>
            <input
              id="filter-from"
              type="date"
              value={filters.fromDate}
              onChange={(event) => onChange({ fromDate: event.target.value })}
              className="input py-2 text-[13px]"
              max={filters.toDate || undefined}
            />
          </div>

          <div>
            <label htmlFor="filter-to" className={FILTER_LABEL}>
              To
            </label>
            <input
              id="filter-to"
              type="date"
              value={filters.toDate}
              onChange={(event) => onChange({ toDate: event.target.value })}
              className="input py-2 text-[13px]"
              min={filters.fromDate || undefined}
            />
          </div>

          <div className="sm:col-span-2 xl:col-span-1">
            <label htmlFor="filter-sort" className={FILTER_LABEL}>
              Sort by
            </label>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(event) => onChange({ sort: event.target.value as SortOption })}
              className="input py-2 text-[13px]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest amount</option>
              <option value="lowest">Lowest amount</option>
            </select>
          </div>
        </div>
      ) : null}
    </div>
  )
}
