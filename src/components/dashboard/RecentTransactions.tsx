import { ArrowRight, Pencil, ReceiptText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { EmptyState } from '@/components/ui/EmptyState'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { formatCurrency } from '@/lib/format'
import { formatRelativeDate } from '@/lib/date'
import type { Category, Transaction } from '@/types'

interface RecentTransactionsProps {
  transactions: Transaction[]
  categories: Category[]
  currency: string
  onEdit: (transaction: Transaction) => void
}

export function RecentTransactions({
  transactions,
  categories,
  currency,
  onEdit,
}: RecentTransactionsProps) {
  const categoryFor = (id: string): Category =>
    categories.find((category) => category.id === id) ?? {
      id,
      name: 'Uncategorized',
      type: 'expense',
      color: '#64748b',
      icon: 'shapes',
    }

  return (
    <div className="card flex h-full flex-col p-5 sm:p-6">
      <SectionHeader
        title="Recent transactions"
        subtitle="Your latest money movements"
        action={
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            View all
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        }
      />

      {transactions.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No transactions yet"
          description="Your latest income and expenses will show up here."
          compact
        />
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {transactions.map((transaction) => {
            const category = categoryFor(transaction.categoryId)
            const isIncome = transaction.type === 'income'
            return (
              <li key={transaction.id}>
                <button
                  type="button"
                  onClick={() => onEdit(transaction)}
                  className="group -mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-surface-muted"
                  aria-label={`Edit ${transaction.title}`}
                  title="Edit transaction"
                >
                  <CategoryIcon category={category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-content">
                      {transaction.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {category.name} · {formatRelativeDate(transaction.date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-[13px] font-semibold whitespace-nowrap tabular-nums ${
                        isIncome
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-content'
                      }`}
                    >
                      {isIncome ? '+' : '−'}
                      {formatCurrency(transaction.amount, currency)}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {isIncome ? 'Income' : 'Expense'}
                    </p>
                  </div>
                  <Pencil
                    size={13}
                    className="shrink-0 text-muted opacity-0 transition group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
