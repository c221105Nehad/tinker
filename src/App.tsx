import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { GuidePage } from './pages/GuidePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SignInPage } from './pages/SignInPage'
import { AccountPage } from './pages/AccountPage'
import { ScrollToTop } from './components/ui/ScrollToTop'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { AppErrorScreen } from './components/ui/AppErrorScreen'
import { AccountMenu } from './components/ui/AccountMenu'

export default function App() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-full">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>
      <header className="border-b border-ink/10 bg-paper/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            Tinker
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-ink/60 sm:inline">Repair guides, in 3D</span>
            <AccountMenu />
          </div>
        </div>
      </header>

      <ScrollToTop />
      <ErrorBoundary key={pathname} fallback={<AppErrorScreen />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/guides/:id" element={<GuidePage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </ErrorBoundary>
    </div>
  )
}