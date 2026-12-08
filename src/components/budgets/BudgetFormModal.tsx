import { Check, Wallet } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import { formatMonth } from '@/lib/date'
import { formatCurrency, getCurrencySymbol } from '@/lib/format'
import type { Category } from '@/types'

interface BudgetFormModalProps {
  open: boolean
  month: string
  onClose: () => void
}

interface BudgetFormErrors {
  totalLimit?: string
  categories: Record<string, string>
}

export function BudgetFormModal({ open, month, onClose }: BudgetFormModalProps) {
  const { categories, budgets, settings, saveBudget } = useFinance()
  const { addToast } = useToast()

  const expenseCategories = useMemo(
    () => categories.filter((category) => category.type === 'expense'),
    [categories],
  )
  const existingBudget = budgets.find((budget) => budget.month === month)
  const currencySymbol = getCurrencySymbol(settings.currency)

  const [totalLimit, setTotalLimit] = useState('')
  const [categoryValues, setCategoryValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<BudgetFormErrors>({ categories: {} })

  useEffect(() => {
    if (!open) return

    setTotalLimit(existingBudget ? String(existingBudget.totalLimit) : '')
    const nextValues: Record<string, string> = {}
    if (existingBudget) {
      for (const limit of existingBudget.categoryLimits) {
        nextValues[limit.categoryId] = String(limit.limit)
      }
    }
    setCategoryValues(nextValues)
    setErrors({ categories: {} })
  }, [open, existingBudget])

  const categoryTotal = expenseCategories.reduce(
    (total, category) => total + (Number(categoryValues[category.id]) || 0),
    0,
  )
  const overallLimit = Number(totalLimit) || 0

  const setCategoryValue = (categoryId: string, value: string) => {
    setCategoryValues((previous) => ({ ...previous, [categoryId]: value }))
    if (errors.categories[categoryId]) {
      setErrors((previous) => {
        const nextCategories = { ...previous.categories }
        delete nextCategories[categoryId]
        return { ...previous, categories: nextCategories }
      })
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: BudgetFormErrors = { categories: {} }
    const parsedTotal = Number(totalLimit)

    if (!totalLimit.trim()) {
      nextErrors.totalLimit = 'Enter your monthly spending limit.'
    } else if (!Number.isFinite(parsedTotal) || parsedTotal <= 0) {
      nextErrors.totalLimit = 'The monthly limit must be greater than zero.'
    }

    const categoryLimits = expenseCategories
      .map((category) => {
        const rawValue = (categoryValues[category.id] ?? '').trim()
        if (!rawValue) return null
        const value = Number(rawValue)
        if (!Number.isFinite(value) || value < 0) {
          nextErrors.categories[category.id] = 'Enter a valid amount.'
          return null
        }
        if (value === 0) return null
        return { categoryId: category.id, limit: Math.round(value * 100) / 100 }
      })
      .filter((item): item is { categoryId: string; limit: number } => item !== null)

    if (nextErrors.totalLimit || Object.keys(nextErrors.categories).length > 0) {
      setErrors(nextErrors)
      const firstCategoryError = Object.keys(nextErrors.categories)[0]
      const focusId = nextErrors.totalLimit
        ? 'budget-total-limit'
        : firstCategoryError
          ? `budget-limit-${firstCategoryError}`
          : null
      if (focusId) {
        window.setTimeout(() => document.getElementById(focusId)?.focus(), 0)
      }
      return
    }

    saveBudget({
      month,
      totalLimit: Math.round(parsedTotal * 100) / 100,
      categoryLimits,
    })
    addToast(`Budget saved for ${formatMonth(month)}.`)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={existingBudget ? 'Edit monthly budget' : 'Set monthly budget'}
      description={`Plan your spending for ${formatMonth(month)}.`}
      icon={
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          <Wallet size={19} />
        </span>
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="px-5 py-5 sm:px-6">
        <Field
          label="Overall monthly limit"
          htmlFor="budget-total-limit"
          error={errors.totalLimit}
          required
          hint="This is the total amount you plan to spend across all categories."
        >
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-medium text-muted">
              {currencySymbol}
            </span>
            <input
              id="budget-total-limit"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={totalLimit}
              onChange={(event) => {
                setTotalLimit(event.target.value)
                if (errors.totalLimit) {
                  setErrors((previous) => ({ ...previous, totalLimit: undefined }))
                }
              }}
              placeholder="0.00"
              className="input pl-9 text-base font-semibold tabular-nums"
              aria-invalid={Boolean(errors.totalLimit)}
            />
          </div>
        </Field>

        <div className="mt-6 border-t border-line pt-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-content">Category limits</h3>
              <p className="mt-0.5 text-xs text-muted">
                Optional. Leave a category blank if you don&apos;t want a specific limit.
              </p>
            </div>
            <span className="text-[11px] text-muted">
              Category total:{' '}
              <span className="font-semibold text-content tabular-nums">
                {formatCurrency(categoryTotal, settings.currency)}
              </span>
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {expenseCategories.map((category: Category) => {
              const fieldId = `budget-limit-${category.id}`
              const fieldError = errors.categories[category.id]
              return (
                <div key={category.id}>
                  <label
                    htmlFor={fieldId}
                    className="mb-1.5 flex items-center gap-2 text-[12px] font-medium text-content"
                  >
                    <CategoryIcon category={category} size="xs" />
                    <span className="truncate">{category.name}</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium text-muted">
                      {currencySymbol}
                    </span>
                    <input
                      id={fieldId}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={categoryValues[category.id] ?? ''}
                      onChange={(event) =>
                        setCategoryValue(category.id, event.target.value)
                      }
                      placeholder="No limit"
                      className="input py-2 pl-8 text-[13px] tabular-nums"
                      aria-invalid={Boolean(fieldError)}
                    />
                  </div>
                  {fieldError ? (
                    <p className="form-error" role="alert">
                      {fieldError}
                    </p>
                  ) : null}
                </div>
              )
            })}
          </div>

          {overallLimit > 0 && categoryTotal > overallLimit ? (
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              Your category limits add up to more than your overall monthly limit. You can
              still save, but the plan may be harder to follow.
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} className="sm:min-w-24">
            Cancel
          </Button>
          <Button type="submit" icon={Check} className="sm:min-w-36">
            Save budget
          </Button>
        </div>
      </form>
    </Modal>
  )
}
