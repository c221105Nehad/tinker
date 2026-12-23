import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { loadGuide, peekGuide } from '../lib/guideStore'
import { useAsync } from '../lib/useAsync'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useUserData } from '../userdata/useUserData'
import { GuideViewer } from '../components/sections/GuideViewer'
import { ErrorPanel, GuideSkeleton } from '../components/ui/LoadingStates'
import { NotFoundPage } from './NotFoundPage'

export function GuidePage() {
  const { id = '' } = useParams<{ id: string }>()

  // A new id means a new function means a new request. useCallback keeps it steady otherwise.
  const load = useCallback(() => loadGuide(id), [id])
  const [state, retry] = useAsync(load, peekGuide(id))

  // The viewer decides which step to open on when it first appears, so for a signed-in visitor we
  // wait for their saved progress before showing it. If that fails we carry on from step 1.
  const { status: savedStatus, progressFor } = useUserData()
  const loading = state.status === 'loading' || savedStatus === 'loading'

  const title = loading
    ? 'Loading guide — Tinker'
    : state.status === 'error'
      ? 'Something went wrong — Tinker'
      : state.data
        ? `${state.data.title} — Tinker`
        : 'Page not found — Tinker'
  useDocumentTitle(title)

  if (loading) return <GuideSkeleton />

  if (state.status === 'error') {
    return (
      <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 py-24 focus:outline-none">
        <ErrorPanel
          title="We couldn’t load this guide"
          message={state.error.message}
          onRetry={retry}
        />
      </main>
    )
  }

  if (state.status !== 'success' || state.data === null) return <NotFoundPage />

  const saved = progressFor(state.data.id)
  return <GuideViewer key={state.data.id} guide={state.data} startStep={saved ? saved.step - 1 : 0} />
}