import { useViewer } from '../../stores/viewerStore'

export function StepList() {
  const guide = useViewer((s) => s.guide)
  const currentStep = useViewer((s) => s.currentStep)
  const goToStep = useViewer((s) => s.goToStep)

  if (!guide) return null

  return (
    <nav aria-label="Steps" className="space-y-1">
      {guide.steps.map((step, i) => {
        const active = i === currentStep
        return (
          <button
            key={step.id}
            onClick={() => goToStep(i)}
            aria-current={active ? 'step' : undefined}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
              active ? 'bg-ink text-paper' : 'hover:bg-ink/5'
            }`}
          >
            <span className="mr-2 text-xs opacity-60">{String(i + 1).padStart(2, '0')}</span>
            {step.title}
          </button>
        )
      })}
    </nav>
  )
}