import { Link } from 'react-router-dom'
import { guides } from '../data/guides'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function HomePage() {
  useDocumentTitle('Tinker — Repair guides, in 3D')

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-10 focus:outline-none">
      <h1 className="text-3xl font-semibold">Guides</h1>
      <ul className="mt-6 space-y-3">
        {guides.map((g) => (
          <li key={g.id}>
            <Link
              to={`/guides/${g.id}`}
              className="block rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <span className="font-medium">{g.title}</span>
              <span className="mt-1 block text-sm text-ink/60">{g.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}