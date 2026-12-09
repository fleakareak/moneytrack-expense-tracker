import { ArrowDownLeft, ArrowUpRight, Check, Palette, Plus } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { CATEGORY_COLORS, CATEGORY_ICON_OPTIONS } from '@/constants/categoryOptions'
import { CATEGORY_ICONS } from '@/constants/icons'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useFinance } from '@/hooks/useFinance'
import { useToast } from '@/hooks/useToast'
import type { Category, TransactionType } from '@/types'

interface CategoryFormModalProps {
  open: boolean
  defaultType: TransactionType
  onClose: () => void
}

const TYPE_DEFAULT_COLORS: Record<TransactionType, string> = {
  expense: '#667036',
  income: '#2f955e',
}

export function CategoryFormModal({
  open,
  defaultType,
  onClose,
}: CategoryFormModalProps) {
  const { categories, addCategory } = useFinance()
  const { addToast } = useToast()

  const [name, setName] = useState('')
  const [type, setType] = useState<TransactionType>(defaultType)
  const [color, setColor] = useState(TYPE_DEFAULT_COLORS[defaultType])
  const [icon, setIcon] = useState('shapes')
  const [nameError, setNameError] = useState<string>()

  useEffect(() => {
    if (!open) return
    setName('')
    setType(defaultType)
    setColor(TYPE_DEFAULT_COLORS[defaultType])
    setIcon('shapes')
    setNameError(undefined)
  }, [open, defaultType])

  const previewCategory: Category = {
    id: 'preview',
    name: name.trim() || 'New category',
    type,
    color,
    icon,
    isCustom: true,
  }

  const validate = (): string | undefined => {
    const trimmedName = name.trim()
    if (!trimmedName) return 'Enter a category name.'
    if (trimmedName.length < 2) return 'Use at least 2 characters.'
    if (trimmedName.length > 30) return 'Keep the name under 30 characters.'
    const duplicate = categories.some(
      (category) =>
        category.type === type &&
        category.name.trim().toLowerCase() === trimmedName.toLowerCase(),
    )
    if (duplicate) return 'A category with this name already exists for this type.'
    return undefined
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const error = validate()
    if (error) {
      setNameError(error)
      document.getElementById('category-name')?.focus()
      return
    }

    addCategory({ name: name.trim(), type, color, icon })
    addToast(`"${name.trim()}" category added.`)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create a category"
      description="Give it a name and a look that makes it easy to spot."
      icon={
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          <Plus size={19} />
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="px-5 py-5 sm:px-6">
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-line bg-surface-muted/70 p-3">
          <CategoryIcon category={previewCategory} size="lg" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
              Preview
            </p>
            <p className="truncate text-sm font-semibold text-content">
              {previewCategory.name}
            </p>
            <p className="text-[11px] text-muted capitalize">{type}</p>
          </div>
          <Palette size={16} className="ml-auto text-muted" aria-hidden="true" />
        </div>

        <div className="space-y-4">
          <div>
            <span className="label">Type</span>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-muted p-1">
              <button
                type="button"
                onClick={() => setType('expense')}
                aria-pressed={type === 'expense'}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  type === 'expense'
                    ? 'bg-surface text-rose-600 shadow-sm dark:bg-slate-800 dark:text-rose-400'
                    : 'text-muted hover:text-content'
                }`}
              >
                <ArrowUpRight size={15} aria-hidden="true" />
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                aria-pressed={type === 'income'}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  type === 'income'
                    ? 'bg-surface text-emerald-600 shadow-sm dark:bg-slate-800 dark:text-emerald-400'
                    : 'text-muted hover:text-content'
                }`}
              >
                <ArrowDownLeft size={15} aria-hidden="true" />
                Income
              </button>
            </div>
          </div>

          <Field label="Category name" htmlFor="category-name" error={nameError} required>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (nameError) setNameError(undefined)
              }}
              placeholder="e.g. Pets, Travel, Side hustle"
              className="input"
              maxLength={30}
              aria-invalid={Boolean(nameError)}
              autoComplete="off"
            />
          </Field>

          <div>
            <span className="label">Colour</span>
            <div className="flex flex-wrap gap-2.5">
              {CATEGORY_COLORS.map((option) => {
                const isSelected = option === color
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setColor(option)}
                    className={`relative h-8 w-8 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                      isSelected
                        ? 'ring-2 ring-slate-500 ring-offset-2 ring-offset-surface dark:ring-slate-300'
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: option }}
                    aria-label={`Use colour ${option}`}
                    aria-pressed={isSelected}
                  >
                    {isSelected ? (
                      <Check
                        size={15}
                        className="absolute inset-0 m-auto text-white drop-shadow"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <span className="label">Icon</span>
            <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-11">
              {CATEGORY_ICON_OPTIONS.map((option) => {
                const Icon = CATEGORY_ICONS[option]
                const isSelected = option === icon
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setIcon(option)}
                    className={`flex h-9 items-center justify-center rounded-lg border transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                      isSelected
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400'
                        : 'border-line text-muted hover:bg-surface-muted hover:text-content'
                    }`}
                    aria-label={`Use ${option} icon`}
                    aria-pressed={isSelected}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} className="sm:min-w-24">
            Cancel
          </Button>
          <Button type="submit" icon={Check} className="sm:min-w-32">
            Add category
          </Button>
        </div>
      </form>
    </Modal>
  )
}
