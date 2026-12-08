import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { FinanceProvider } from '@/context/FinanceProvider'
import { ToastProvider } from '@/context/ToastProvider'
import { UIProvider } from '@/context/UIProvider'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const TransactionsPage = lazy(() => import('@/pages/TransactionsPage'))
const BudgetsPage = lazy(() => import('@/pages/BudgetsPage'))
const ReportsPage = lazy(() => import('@/pages/ReportsPage'))
const CategoriesPage = lazy(() => import('@/pages/CategoriesPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))

function App() {
  return (
    <FinanceProvider>
      <ToastProvider>
        <UIProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="transactions" element={<TransactionsPage />} />
                <Route path="budgets" element={<BudgetsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </UIProvider>
      </ToastProvider>
    </FinanceProvider>
  )
}

export default App
