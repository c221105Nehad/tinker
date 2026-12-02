import { useViewer } from '../../stores/viewerStore'
import type { PartName } from '../../data/types'

export function PartsList({ parts }: { parts: PartName[] }) {
  const hoveredPart = useViewer((s) => s.hoveredPart)
  const selectedPart = useViewer((s) => s.selectedPart)
  const setHoveredPart = useViewer((s) => s.setHoveredPart)
  const setSelectedPart = useViewer((s) => s.setSelectedPart)

  return (
    <ul className="flex flex-wrap gap-1.5">
      {parts.map((part) => {
        const selected = selectedPart === part
        const hovered = hoveredPart === part
        return (
          <li key={part}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => setSelectedPart(selected ? null : part)}
              onMouseEnter={() => setHoveredPart(part)}
              onMouseLeave={() => setHoveredPart(null)}
              onFocus={() => setHoveredPart(part)}
              onBlur={() => setHoveredPart(null)}
              className={`min-h-[32px] rounded-full px-2.5 py-1 text-xs capitalize transition ${
                selected
                  ? 'bg-ink text-paper'
                  : hovered
                    ? 'bg-ink/15 text-ink'
                    : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
              }`}
            >
              {part.replace(/_/g, ' ')}
            </button>
          </li>
        )
      })}
    </ul>
  )
}