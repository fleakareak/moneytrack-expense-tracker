import { ArrowDownLeft, ArrowUpRight, Plus, Tag, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CategoryFormModal } from '@/components/categories/CategoryFormModal'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { Category, TransactionType } from '@/types'

export default function CategoriesPage() {
  const { transactions, categories, settings, deleteCategory } = useFinance()
  const { addToast } = useToast()

  const [activeType, setActiveType] = useState<TransactionType>('expense')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null)

  const categoryStats = useMemo(() => {
    const stats = new Map<string, { count: number; total: number }>()
    for (const transaction of transactions) {
      const current = stats.get(transaction.categoryId) ?? { count: 0, total: 0 }
      current.count += 1
      current.total += transaction.amount
      stats.set(transaction.categoryId, current)
    }
    return stats
  }, [transactions])

  const visibleCategories = categories.filter((category) => category.type === activeType)
  const expenseCount = categories.filter((category) => category.type === 'expense').length
  const incomeCount = categories.filter((category) => category.type === 'income').length

  const requestDelete = (category: Category) => {
    const usageCount = categoryStats.get(category.id)?.count ?? 0
    if (usageCount > 0) {
      addToast(
        `"${category.name}" is used by ${usageCount} transaction${
          usageCount === 1 ? '' : 's'
        }. Delete or reassign those records first.`,
        'error',
      )
      return
    }
    setPendingDelete(category)
  }

  const confirmDelete = () => {
    if (!pendingDelete) return
    const result = deleteCategory(pendingDelete.id)
    if (result.ok) {
      addToast(`"${pendingDelete.name}" category deleted.`)
    } else {
      addToast(result.reason ?? 'The category could not be deleted.', 'error')
    }
    setPendingDelete(null)
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Category type"
          className="inline-flex rounded-xl border border-line bg-surface p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeType === 'expense'}
            onClick={() => setActiveType('expense')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition ${
              activeType === 'expense'
                ? 'bg-surface-muted text-content shadow-xs'
                : 'text-muted hover:text-content'
            }`}
          >
            <ArrowUpRight
              size={14}
              className={
                activeType === 'expense'
                  ? 'text-rose-500'
                  : 'text-muted'
              }
              aria-hidden="true"
            />
            Expenses
            <span className="rounded-full bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted tabular-nums">
              {expenseCount}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeType === 'income'}
            onClick={() => setActiveType('income')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition ${
              activeType === 'income'
                ? 'bg-surface-muted text-content shadow-xs'
                : 'text-muted hover:text-content'
            }`}
          >
            <ArrowDownLeft
              size={14}
              className={
                activeType === 'income'
                  ? 'text-emerald-500'
                  : 'text-muted'
              }
              aria-hidden="true"
            />
            Income
            <span className="rounded-full bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted tabular-nums">
              {incomeCount}
            </span>
          </button>
        </div>

        <Button icon={Plus} onClick={() => setIsFormOpen(true)}>
          Add category
        </Button>
      </div>

      <p className="mb-4 rounded-xl border border-line bg-surface-muted/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
        Default categories are always available. Custom categories can be deleted once no
        transactions use them.
      </p>

      {visibleCategories.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Tag}
            title="No categories yet"
            description="Create a category to organize your transactions."
            action={
              <Button icon={Plus} onClick={() => setIsFormOpen(true)}>
                Add category
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleCategories.map((category) => {
            const stats = categoryStats.get(category.id) ?? { count: 0, total: 0 }
            return (
              <div
                key={category.id}
                className="card group relative overflow-hidden p-4 transition hover:shadow-card-lg sm:p-5"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-0.5 opacity-70"
                  style={{
                    background: `linear-gradient(to right, ${category.color}, transparent)`,
                  }}
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <CategoryIcon category={category} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-content">
                        {category.name}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge
                          tone={activeType === 'expense' ? 'red' : 'green'}
                          className="px-1.5 py-0.5 text-[9px]"
                        >
                          {activeType === 'expense' ? 'Expense' : 'Income'}
                        </Badge>
                        {category.isCustom ? (
                          <Badge
                            tone="violet"
                            className="px-1.5 py-0.5 text-[9px]"
                          >
                            Custom
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  {category.isCustom ? (
                    <button
                      type="button"
                      onClick={() => requestDelete(category)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted opacity-70 transition hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      aria-label={`Delete ${category.name} category`}
                      title={
                        stats.count > 0
                          ? 'In use — cannot be deleted'
                          : 'Delete category'
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  ) : null}
                </div>

                <div className="mt-4 grid grid-cols-2 divide-x divide-line rounded-lg border border-line bg-surface-muted/60 py-2.5">
                  <div className="px-3">
                    <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                      {activeType === 'expense' ? 'Total spent' : 'Total received'}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] font-semibold text-content tabular-nums">
                      {formatCurrency(stats.total, settings.currency, {
                        compact: stats.total >= 100000,
                      })}
                    </p>
                  </div>
                  <div className="px-3">
                    <p className="text-[9px] font-semibold tracking-wide text-muted uppercase">
                      Transactions
                    </p>
                    <p className="mt-0.5 text-[13px] font-semibold text-content tabular-nums">
                      {formatNumber(stats.count)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <p className="mt-5 rounded-xl border border-dashed border-line-strong bg-surface-muted/40 px-4 py-3 text-center text-[11px] leading-relaxed text-muted">
        Tip: use clear, everyday names so transactions are easy to recognize later.
      </p>

      <CategoryFormModal
        open={isFormOpen}
        defaultType={activeType}
        onClose={() => setIsFormOpen(false)}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this category?"
        description={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from your category list. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete category"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
