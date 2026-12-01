import { useEffect, useRef } from 'react'
import { useViewer } from '../../stores/viewerStore'

export function StepList() {
  const guide = useViewer((s) => s.guide)
  const currentStep = useViewer((s) => s.currentStep)
  const goToStep = useViewer((s) => s.goToStep)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const active = navRef.current?.querySelector<HTMLElement>('[aria-current="step"]')
    active?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [currentStep])

  if (!guide) return null

  return (
    <nav
      ref={navRef}
      aria-label="Steps"
      className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
    >
      {guide.steps.map((step, i) => {
        const active = i === currentStep
        return (
          <button
            key={step.id}
            onClick={() => goToStep(i)}
            aria-current={active ? 'step' : undefined}
            className={`flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:w-full lg:whitespace-normal ${
              active
                ? 'border-ink bg-ink text-paper'
                : 'border-ink/10 hover:bg-ink/5 lg:border-transparent'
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