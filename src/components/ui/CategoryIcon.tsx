import { getCategoryIcon } from '@/constants/icons'
import type { Category } from '@/types'
import { cn } from '@/lib/cn'

interface CategoryIconProps {
  category: Category
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const CONTAINER_SIZES = {
  xs: 'h-7 w-7 rounded-lg',
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-12 w-12 rounded-xl',
  xl: 'h-14 w-14 rounded-2xl',
}

const ICON_SIZES = {
  xs: 14,
  sm: 17,
  md: 18,
  lg: 22,
  xl: 26,
}

export function CategoryIcon({ category, size = 'md', className }: CategoryIconProps) {
  const Icon = getCategoryIcon(category.icon)

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center',
        CONTAINER_SIZES[size],
        className,
      )}
      style={{
        backgroundColor: `${category.color}1f`,
        color: category.color,
      }}
      aria-hidden="true"
    >
      <Icon size={ICON_SIZES[size]} strokeWidth={2} />
    </div>
  )
}
