import { Button } from "./Button";

export function CardsSkeleton() {
  return (
    <div role="status" className="mt-6">
      <span className="sr-only">Loading guides…</span>
      <ul
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {[0, 1, 2].map((n) => (
          <li key={n} className="h-44 animate-pulse rounded-2xl bg-ink/5" />
        ))}
      </ul>
    </div>
  );
}

export function GuideSkeleton() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-4 py-10 focus:outline-none"
    >
      <div role="status">
        <span className="sr-only">Loading guide…</span>
        <div aria-hidden="true" className="space-y-6">
          <div className="h-8 w-2/3 animate-pulse rounded bg-ink/5" />
          <div className="aspect-video w-full animate-pulse rounded-2xl bg-ink/5" />
          <div className="h-32 animate-pulse rounded-2xl bg-ink/5" />
        </div>
      </div>
    </main>
  );
}

type ErrorPanelProps = { title: string; message: string; onRetry: () => void };

export function ErrorPanel({ title, message, onRetry }: ErrorPanelProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl bg-white p-8 text-center shadow-sm"
    >
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-ink/70">{message}</p>
      <Button className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
