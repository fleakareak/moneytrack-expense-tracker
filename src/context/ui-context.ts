import { createContext } from 'react'
import type { Transaction } from '@/types'

export interface UIContextValue {
  isTransactionModalOpen: boolean
  editingTransaction: Transaction | null
  openTransactionModal: (transaction?: Transaction) => void
  closeTransactionModal: () => void
}

export const UIContext = createContext<UIContextValue | null>(null)
