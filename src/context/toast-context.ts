import { createContext } from 'react'

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  message: string
  kind: ToastKind
}

export interface ToastContextValue {
  toasts: ToastItem[]
  addToast: (message: string, kind?: ToastKind) => void
  dismissToast: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
