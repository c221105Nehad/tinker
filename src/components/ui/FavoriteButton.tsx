import { useState } from 'react'
import { useUserData } from '../../userdata/useUserData'

export function FavoriteButton({ guideId }: { guideId: string }) {
  const { isFavorite, toggleFavorite } = useUserData()
  const [failed, setFailed] = useState(false)
  const saved = isFavorite(guideId)

  async function onClick() {
    setFailed(false)
    if (!(await toggleFavorite(guideId))) setFailed(true)
  }

  return (
    <div>
      {/* The label stays the same and aria-pressed says whether it is on, like the other toggles */}
      <button
        type="button"
        aria-pressed={saved}
        onClick={onClick}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
          saved ? 'bg-ink text-paper' : 'bg-white text-ink shadow-sm hover:bg-ink/5'
        }`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-7-4.6-9.3-9.1C1.3 8.8 3 5.5 6.2 5.5c1.9 0 3.2 1 3.8 2.2.6-1.2 1.9-2.2 3.8-2.2 3.2 0 4.9 3.3 3.5 6.4C19 16.4 12 21 12 21z" />
        </svg>
        Save guide
      </button>
      {failed && (
        <p role="alert" className="mt-2 text-sm text-rose-800">
          Couldn’t update your saved guides. Please try again.
        </p>
      )}
    </div>
  )
}