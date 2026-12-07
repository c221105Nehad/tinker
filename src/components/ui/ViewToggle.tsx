import { useViewer } from '../../stores/viewerStore'
import { Button } from './Button'

export function ViewToggle() {
  const view3d = useViewer((s) => s.view3d)
  const setView3d = useViewer((s) => s.setView3d)

  return (
    <Button
      variant="ghost"
      aria-pressed={view3d}
      onClick={() => setView3d(!view3d)}
      className={`absolute right-3 top-3 shadow-sm ${
        view3d ? 'bg-ink text-paper hover:bg-ink/90' : 'bg-white/90'
      }`}
    >
      3D view
    </Button>
  )
}