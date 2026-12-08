import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from 'lucide-react'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { formatCurrency } from '@/lib/format'
import { formatDate } from '@/lib/date'
import type { Category, Transaction } from '@/types'

interface TransactionTableProps {
  transactions: Transaction[]
  categories: Category[]
  currency: string
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

export function TransactionTable({
  transactions,
  categories,
  currency,
  onEdit,
  onDelete,
}: TransactionTableProps) {
  const categoryFor = (id: string): Category =>
    categories.find((category) => category.id === id) ?? {
      id,
      name: 'Uncategorized',
      type: 'expense',
      color: '#64748b',
      icon: 'shapes',
    }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr className="border-b border-line bg-surface-muted/60">
              <th className="table-th pl-5">Transaction</th>
              <th className="table-th">Category</th>
              <th className="table-th">Date</th>
              <th className="table-th">Type</th>
              <th className="table-th text-right">Amount</th>
              <th className="table-th pr-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {transactions.map((transaction) => {
              const category = categoryFor(transaction.categoryId)
              const isIncome = transaction.type === 'income'
              return (
                <tr
                  key={transaction.id}
                  className="group transition-colors hover:bg-surface-muted/55"
                >
                  <td className="table-td pl-5">
                    <div className="flex items-center gap-3">
                      <CategoryIcon category={category} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-content">{transaction.title}</p>
                        {transaction.notes ? (
                          <p className="mt-0.5 max-w-[260px] truncate text-xs text-muted">
                            {transaction.notes}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </span>
                  </td>
                  <td className="table-td text-[13px] whitespace-nowrap text-muted">
                    {formatDate(transaction.date)}
                  </td>
                  <td className="table-td">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isIncome
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft size={11} aria-hidden="true" />
                      ) : (
                        <ArrowUpRight size={11} aria-hidden="true" />
                      )}
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td
                    className={`table-td text-right font-semibold whitespace-nowrap tabular-nums ${
                      isIncome
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isIncome ? '+' : '−'}
                    {formatCurrency(transaction.amount, currency)}
                  </td>
                  <td className="table-td pr-5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(transaction)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-surface hover:text-content focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
                        aria-label={`Edit ${transaction.title}`}
                        title="Edit transaction"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(transaction)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        aria-label={`Delete ${transaction.title}`}
                        title="Delete transaction"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <ul className="divide-y divide-line md:hidden">
        {transactions.map((transaction) => {
          const category = categoryFor(transaction.categoryId)
          const isIncome = transaction.type === 'income'
          return (
            <li key={transaction.id} className="px-4 py-3.5">
              <div className="flex items-start gap-3">
                <CategoryIcon category={category} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="truncate text-sm font-medium text-content">
                      {transaction.title}
                    </p>
                    <p
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        isIncome
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isIncome ? '+' : '−'}
                      {formatCurrency(transaction.amount, currency)}
                    </p>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(transaction.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{isIncome ? 'Income' : 'Expense'}</span>
                  </div>
                  {transaction.notes ? (
                    <p className="mt-1 line-clamp-1 text-xs text-muted/80">
                      {transaction.notes}
                    </p>
                  ) : null}
                  <div className="mt-2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(transaction)}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-muted transition hover:bg-surface-muted hover:text-content"
                      aria-label={`Edit ${transaction.title}`}
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(transaction)}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-muted transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      aria-label={`Delete ${transaction.title}`}
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
