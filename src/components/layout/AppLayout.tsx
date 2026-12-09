import { LockKeyhole } from 'lucide-react'
import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { TransactionFormModal } from '@/components/transactions/TransactionFormModal'
import { PageSkeleton } from '@/components/ui/PageSkeleton'

export function AppLayout() {
  const [isNavigationOpen, setIsNavigationOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setIsNavigationOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  useEffect(() => {
    if (!isNavigationOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsNavigationOpen(false)
    }
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isNavigationOpen])

  return (
    <div className="min-h-screen bg-page">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-content focus:shadow-card-lg focus:outline-2 focus:outline-offset-2 focus:outline-emerald-500"
      >
        Skip to main content
      </a>

      <Sidebar open={isNavigationOpen} onClose={() => setIsNavigationOpen(false)} />

      {isNavigationOpen ? (
        <button
          type="button"
          className="animate-fade-in fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setIsNavigationOpen(false)}
          aria-label="Close navigation menu"
        />
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-[272px]">
        <Topbar onOpenNavigation={() => setIsNavigationOpen(true)} />

        <main id="main-content" className="flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </main>

        <footer className="border-t border-line/80 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-1.5 text-[11px] text-muted sm:flex-row">
            <span>© {new Date().getFullYear()} MoneyTrack</span>
            <span className="inline-flex items-center gap-1.5">
              <LockKeyhole size={11} aria-hidden="true" />
              Your data stays in this browser.
            </span>
          </div>
        </footer>
      </div>

      <TransactionFormModal />
    </div>
  )
}
