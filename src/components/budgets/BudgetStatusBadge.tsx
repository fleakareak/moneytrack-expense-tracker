import { Badge } from '@/components/ui/Badge'
import type { BudgetStatus } from '@/types'

interface BudgetStatusBadgeProps {
  status: BudgetStatus
  className?: string
}

const LABELS: Record<BudgetStatus, string> = {
  'on-track': 'On track',
  warning: 'Close to limit',
  over: 'Over budget',
}

export function BudgetStatusBadge({ status, className }: BudgetStatusBadgeProps) {
  const tone = status === 'over' ? 'red' : status === 'warning' ? 'amber' : 'green'
  return (
    <Badge tone={tone} dot className={className}>
      {LABELS[status]}
    </Badge>
  )
}
