import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found — Tinker')

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 py-24 text-center focus:outline-none">
      <p className="text-sm font-semibold uppercase tracking-wider text-ink/60">404</p>
      <h1 className="mt-2 text-3xl font-semibold">We couldn’t find that page</h1>
      <p className="mt-3 text-ink/70">The guide may have moved, or the link may be mistyped.</p>
      <Link
        to="/"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-ink/90"
      >
        Browse all guides
      </Link>
    </main>
  )
}