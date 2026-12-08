import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  ReceiptText,
  SearchX,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  TransactionFilters,
  type TransactionFilterState,
} from '@/components/transactions/TransactionFilters'
import { TransactionTable } from '@/components/transactions/TransactionTable'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import { useUI } from '@/hooks/useUI'
import { isDateWithinRange } from '@/lib/date'
import { getTotals, sortTransactions } from '@/lib/finance'
import { formatCurrency } from '@/lib/format'
import type { Transaction } from '@/types'

const PAGE_SIZE = 10

const DEFAULT_FILTERS: TransactionFilterState = {
  search: '',
  type: 'all',
  categoryId: 'all',
  fromDate: '',
  toDate: '',
  sort: 'newest',
}

export default function TransactionsPage() {
  const {
    transactions,
    categories,
    settings,
    deleteTransaction,
    loadDemoData,
  } = useFinance()
  const { openTransactionModal } = useUI()
  const { addToast } = useToast()

  const [filters, setFilters] = useState<TransactionFilterState>(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null)

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.type !== 'all' ||
    filters.categoryId !== 'all' ||
    filters.fromDate !== '' ||
    filters.toDate !== '' ||
    filters.sort !== 'newest'

  const filteredTransactions = useMemo(() => {
    const search = filters.search.trim().toLowerCase()

    const matching = transactions.filter((transaction) => {
      if (search && !transaction.title.toLowerCase().includes(search)) return false
      if (filters.type !== 'all' && transaction.type !== filters.type) return false
      if (filters.categoryId !== 'all' && transaction.categoryId !== filters.categoryId) {
        return false
      }
      if (
        !isDateWithinRange(
          transaction.date,
          filters.fromDate || undefined,
          filters.toDate || undefined,
        )
      ) {
        return false
      }
      return true
    })

    return sortTransactions(matching, filters.sort)
  }, [transactions, filters])

  const filteredTotals = useMemo(() => getTotals(filteredTransactions), [filteredTransactions])

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, filteredTransactions.length)
  const paginatedTransactions = filteredTransactions.slice(startIndex, endIndex)

  const updateFilters = (patch: Partial<TransactionFilterState>) => {
    setFilters((previous) => {
      const next = { ...previous, ...patch }
      if (patch.type && patch.type !== 'all' && next.categoryId !== 'all') {
        const selectedCategory = categories.find(
          (category) => category.id === next.categoryId,
        )
        if (selectedCategory && selectedCategory.type !== patch.type) {
          next.categoryId = 'all'
        }
      }
      return next
    })
    setPage(1)
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setPage(1)
  }

  const availableFilterCategories =
    filters.type === 'all'
      ? categories
      : categories.filter((category) => category.type === filters.type)

  const confirmDelete = () => {
    if (!pendingDelete) return
    deleteTransaction(pendingDelete.id)
    addToast(`"${pendingDelete.title}" was deleted.`)
    setPendingDelete(null)
    if (paginatedTransactions.length === 1 && currentPage > 1) {
      setPage(currentPage - 1)
    }
  }

  const handleLoadDemo = () => {
    const result = loadDemoData()
    if (result.transactionsAdded > 0) {
      addToast(`Loaded ${result.transactionsAdded} sample transactions.`)
    } else {
      addToast('Sample data is already loaded.', 'info')
    }
  }

  if (transactions.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={ReceiptText}
          title="No transactions yet"
          description="Start by logging your first income or expense. You can also load a set of realistic sample records to explore the app."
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
      <TransactionFilters
        filters={filters}
        categories={availableFilterCategories}
        onChange={updateFilters}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 className="section-title">Transaction history</h2>
            <p className="section-subtitle">
              {filteredTransactions.length} of {transactions.length} transaction
              {transactions.length === 1 ? '' : 's'}
              {hasActiveFilters
                ? ` ${filteredTransactions.length === 1 ? 'matches' : 'match'} your filters`
                : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              <ArrowDownLeft size={12} aria-hidden="true" />
              {formatCurrency(filteredTotals.income, settings.currency)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              <ArrowUpRight size={12} aria-hidden="true" />
              {formatCurrency(filteredTotals.expenses, settings.currency)}
            </span>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching transactions"
            description="Try a different search term or loosen your filters to find what you're looking for."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Clear all filters
              </Button>
            }
          />
        ) : (
          <>
            <TransactionTable
              transactions={paginatedTransactions}
              categories={categories}
              currency={settings.currency}
              onEdit={openTransactionModal}
              onDelete={setPendingDelete}
            />
            {filteredTransactions.length > PAGE_SIZE ? (
              <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3.5 sm:flex-row sm:px-5">
                <p className="text-xs text-muted">
                  Showing{' '}
                  <span className="font-semibold text-content">{startIndex + 1}</span>–
                  <span className="font-semibold text-content">{endIndex}</span> of{' '}
                  <span className="font-semibold text-content">
                    {filteredTransactions.length}
                  </span>
                </p>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={ChevronLeft}
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <span className="px-1.5 text-xs text-muted">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    iconRight={ChevronRight}
                    disabled={currentPage === totalPages}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this transaction?"
        description={
          pendingDelete
            ? `"${pendingDelete.title}" (${formatCurrency(
                pendingDelete.amount,
                settings.currency,
              )}) will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete transaction"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
