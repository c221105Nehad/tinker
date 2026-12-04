import { useViewer } from '../../stores/viewerStore'
import { Button } from './Button'

export function ExplodeToggle() {
  const mode = useViewer((s) => s.mode)
  const setMode = useViewer((s) => s.setMode)
  const exploded = mode === 'exploded'

  return (
    <Button
      variant="ghost"
      aria-pressed={exploded}
      onClick={() => setMode(exploded ? 'normal' : 'exploded')}
      className={`absolute bottom-3 right-3 shadow-sm ${
        exploded ? 'bg-ink text-paper hover:bg-ink/90' : 'bg-white/90'
      }`}
    >
      Exploded view
    </Button>
  )
}