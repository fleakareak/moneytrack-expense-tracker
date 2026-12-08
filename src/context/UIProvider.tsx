import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { UIContext } from '@/context/ui-context'
import type { Transaction } from '@/types'

interface UIProviderProps {
  children: ReactNode
}

export function UIProvider({ children }: UIProviderProps) {
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)

  const openTransactionModal = useCallback((transaction?: Transaction) => {
    setEditingTransaction(transaction ?? null)
    setIsTransactionModalOpen(true)
  }, [])

  const closeTransactionModal = useCallback(() => {
    setIsTransactionModalOpen(false)
    setEditingTransaction(null)
  }, [])

  const value = useMemo(
    () => ({
      isTransactionModalOpen,
      editingTransaction,
      openTransactionModal,
      closeTransactionModal,
    }),
    [isTransactionModalOpen, editingTransaction, openTransactionModal, closeTransactionModal],
  )

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}
