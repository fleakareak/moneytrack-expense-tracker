import { ArrowDownLeft, ArrowUpRight, Check, Pencil, Plus } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import { useUI } from '@/hooks/useUI'
import { getCurrencySymbol } from '@/lib/format'
import { getTodayISO } from '@/lib/date'
import type { TransactionType } from '@/types'

interface FormErrors {
  title?: string
  amount?: string
  categoryId?: string
  date?: string
}

interface FormState {
  title: string
  amount: string
  type: TransactionType
  categoryId: string
  date: string
  notes: string
}

export function TransactionFormModal() {
  const { isTransactionModalOpen, editingTransaction, closeTransactionModal } = useUI()
  const { categories, addTransaction, updateTransaction, settings } = useFinance()
  const { addToast } = useToast()

  const [form, setForm] = useState<FormState>({
    title: '',
    amount: '',
    type: 'expense',
    categoryId: '',
    date: getTodayISO(),
    notes: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    if (!isTransactionModalOpen) return

    if (editingTransaction) {
      setForm({
        title: editingTransaction.title,
        amount: String(editingTransaction.amount),
        type: editingTransaction.type,
        categoryId: editingTransaction.categoryId,
        date: editingTransaction.date,
        notes: editingTransaction.notes ?? '',
      })
    } else {
      const defaultCategory = categories.find((category) => category.type === 'expense')
      setForm({
        title: '',
        amount: '',
        type: 'expense',
        categoryId: defaultCategory?.id ?? '',
        date: getTodayISO(),
        notes: '',
      })
    }
    setErrors({})
  }, [isTransactionModalOpen, editingTransaction, categories])

  const availableCategories = categories.filter((category) => category.type === form.type)
  const isEditing = Boolean(editingTransaction)
  const currencySymbol = getCurrencySymbol(settings.currency)

  const updateField = <Key extends keyof FormState>(key: Key, value: FormState[Key]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    if (key === 'title' || key === 'amount' || key === 'categoryId' || key === 'date') {
      const errorKey = key
      setErrors((previous) => ({ ...previous, [errorKey]: undefined }))
    }
  }

  const handleTypeChange = (type: TransactionType) => {
    const nextCategories = categories.filter((category) => category.type === type)
    const currentIsValid = nextCategories.some((category) => category.id === form.categoryId)
    setForm((previous) => ({
      ...previous,
      type,
      categoryId: currentIsValid ? previous.categoryId : (nextCategories[0]?.id ?? ''),
    }))
    setErrors((previous) => ({ ...previous, categoryId: undefined }))
  }

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {}
    if (!form.title.trim()) {
      nextErrors.title = 'Give this transaction a short title.'
    } else if (form.title.trim().length < 2) {
      nextErrors.title = 'The title must be at least 2 characters.'
    }

    const amount = Number(form.amount)
    if (!form.amount.trim()) {
      nextErrors.amount = 'Enter an amount.'
    } else if (!Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount = 'Amount must be greater than zero.'
    } else if (amount > 1_000_000_000) {
      nextErrors.amount = 'That amount is too large.'
    }

    if (!form.categoryId) {
      nextErrors.categoryId = 'Choose a category.'
    } else if (!availableCategories.some((category) => category.id === form.categoryId)) {
      nextErrors.categoryId = 'Choose a valid category for this type.'
    }

    if (!form.date) {
      nextErrors.date = 'Choose a date.'
    }

    return nextErrors
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstKey = Object.keys(nextErrors)[0]
      document.getElementById(`transaction-${firstKey}`)?.focus()
      return
    }

    const payload = {
      title: form.title.trim(),
      amount: Math.round(Number(form.amount) * 100) / 100,
      type: form.type,
      categoryId: form.categoryId,
      date: form.date,
      notes: form.notes.trim() || undefined,
    }

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload)
      addToast('Transaction updated successfully.')
    } else {
      addTransaction(payload)
      addToast('Transaction added successfully.')
    }

    closeTransactionModal()
  }

  return (
    <Modal
      open={isTransactionModalOpen}
      onClose={closeTransactionModal}
      title={isEditing ? 'Edit transaction' : 'Add transaction'}
      description={
        isEditing
          ? 'Update the details of this record.'
          : 'Log a new income or expense to keep your records current.'
      }
      icon={
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          {isEditing ? <Pencil size={18} /> : <Plus size={19} />}
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="px-5 py-5 sm:px-6">
        <div className="mb-5">
          <span className="label">Transaction type</span>
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              aria-pressed={form.type === 'expense'}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                form.type === 'expense'
                  ? 'bg-surface text-rose-600 shadow-sm dark:bg-slate-800 dark:text-rose-400'
                  : 'text-muted hover:text-content'
              }`}
            >
              <ArrowUpRight size={16} aria-hidden="true" />
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              aria-pressed={form.type === 'income'}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                form.type === 'income'
                  ? 'bg-surface text-emerald-600 shadow-sm dark:bg-slate-800 dark:text-emerald-400'
                  : 'text-muted hover:text-content'
              }`}
            >
              <ArrowDownLeft size={16} aria-hidden="true" />
              Income
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <Field label="Title" htmlFor="transaction-title" error={errors.title} required>
            <input
              id="transaction-title"
              type="text"
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
              placeholder="e.g. Weekly groceries"
              className="input"
              aria-invalid={Boolean(errors.title)}
              maxLength={80}
              autoComplete="off"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount" htmlFor="transaction-amount" error={errors.amount} required>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-medium text-muted">
                  {currencySymbol}
                </span>
                <input
                  id="transaction-amount"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(event) => updateField('amount', event.target.value)}
                  placeholder="0.00"
                  className="input pl-9 font-semibold tabular-nums"
                  aria-invalid={Boolean(errors.amount)}
                />
              </div>
            </Field>

            <Field label="Date" htmlFor="transaction-date" error={errors.date} required>
              <input
                id="transaction-date"
                type="date"
                value={form.date}
                onChange={(event) => updateField('date', event.target.value)}
                className="input"
                aria-invalid={Boolean(errors.date)}
              />
            </Field>
          </div>

          <Field
            label="Category"
            htmlFor="transaction-categoryId"
            error={errors.categoryId}
            required
          >
            <select
              id="transaction-categoryId"
              value={form.categoryId}
              onChange={(event) => updateField('categoryId', event.target.value)}
              className="input"
              aria-invalid={Boolean(errors.categoryId)}
            >
              <option value="" disabled>
                Select a category
              </option>
              {availableCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Notes"
            htmlFor="transaction-notes"
            hint="Optional — add context you may want later."
          >
            <textarea
              id="transaction-notes"
              value={form.notes}
              onChange={(event) => updateField('notes', event.target.value)}
              placeholder="Add a short note…"
              rows={3}
              maxLength={240}
              className="input resize-none"
            />
          </Field>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={closeTransactionModal} className="sm:min-w-24">
            Cancel
          </Button>
          <Button type="submit" icon={Check} className="sm:min-w-36">
            {isEditing ? 'Save changes' : 'Add transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
