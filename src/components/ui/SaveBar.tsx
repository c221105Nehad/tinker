import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useUserData } from '../../userdata/useUserData'
import { FavoriteButton } from './FavoriteButton'

type Props = {
  guideId: string
  // The step (counting from 1) this guide opened on because of saved progress, while still on it
  resumedAt: number | null
  onStartOver: () => void
}

export function SaveBar({ guideId, resumedAt, onStartOver }: Props) {
  const { state } = useAuth()
  const { status } = useUserData()

  if (state.status === 'signedOut') {
    return (
      <p className="text-sm text-ink/70">
        <Link to="/sign-in" className="font-medium text-ink underline underline-offset-2">
          Sign in
        </Link>{' '}
        to save your progress and favourite guides.
      </p>
    )
  }
  if (status !== 'ready') return null

  return (
    <div className="flex flex-wrap items-center gap-3">
      <FavoriteButton guideId={guideId} />
      {resumedAt !== null && (
        <p className="text-sm text-ink/70">
          Picked up where you left off (step {resumedAt}).{' '}
          <button type="button" onClick={onStartOver} className="font-medium text-ink underline underline-offset-2">
            Start over
          </button>
        </p>
      )}
    </div>
  )
}