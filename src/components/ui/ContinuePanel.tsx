import { Link } from 'react-router-dom'
import type { Guide } from '../../data/types'
import { useUserData } from '../../userdata/useUserData'

// The most recent guide the visitor started, with a way straight back to it
export function ContinuePanel({ guides }: { guides: Guide[] }) {
  const { status, recentProgress } = useUserData()
  if (status !== 'ready') return null

  for (const entry of recentProgress()) {
    const guide = guides.find((g) => g.id === entry.guideId)
    if (!guide) continue
    const total = guide.steps.length
    return (
      <section aria-labelledby="continue-heading" className="mt-8 rounded-2xl bg-ink p-5 text-paper">
        <h2 id="continue-heading" className="text-xs font-semibold uppercase tracking-wider text-paper/70">
          Continue where you left off
        </h2>
        <Link to={`/guides/${guide.id}`} className="mt-2 flex flex-wrap items-baseline justify-between gap-2 hover:underline">
          <span className="text-lg font-semibold">{guide.title}</span>
          <span className="text-sm text-paper/80">
            Step {Math.min(entry.step, total)} of {total}
          </span>
        </Link>
      </section>
    )
  }
  return null
}