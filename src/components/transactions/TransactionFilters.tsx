import { ListFilter, RotateCcw, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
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

export function TransactionFilters({
  filters,
  categories,
  onChange,
  onReset,
  hasActiveFilters,
}: TransactionFiltersProps) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-content">
          <ListFilter size={16} className="text-emerald-600 dark:text-emerald-400" />
          Filters
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={RotateCcw}
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="-mr-1 text-xs"
        >
          Reset
        </Button>
      </div>

      <div className="space-y-3">
        <div className="relative">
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

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          <div>
            <label htmlFor="filter-type" className="mb-1.5 block text-[11px] font-semibold tracking-wide text-muted uppercase">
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
            <label htmlFor="filter-category" className="mb-1.5 block text-[11px] font-semibold tracking-wide text-muted uppercase">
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
            <label htmlFor="filter-from" className="mb-1.5 block text-[11px] font-semibold tracking-wide text-muted uppercase">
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
            <label htmlFor="filter-to" className="mb-1.5 block text-[11px] font-semibold tracking-wide text-muted uppercase">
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

          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="filter-sort" className="mb-1.5 block text-[11px] font-semibold tracking-wide text-muted uppercase">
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
      </div>
    </div>
  )
}
