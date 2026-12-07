import { Button } from './Button'

export function AppErrorScreen() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 py-24 text-center focus:outline-none">
      <p className="text-sm font-semibold uppercase tracking-wider text-ink/60">Error</p>
      <h1 className="mt-2 text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 text-ink/70">
        An unexpected error stopped this page from loading. Reloading usually fixes it.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={() => window.location.reload()}>Reload page</Button>
        {/* A plain link on purpose: it reloads the whole app, which is what we want after a crash */}
        <a
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-sm font-medium hover:bg-ink/5"
        >
          Back to home
        </a>
      </div>
    </main>
  )
}