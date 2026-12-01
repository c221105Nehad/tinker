import { useEffect } from 'react'
import { useViewer } from '../../stores/viewerStore'
import { chairGuide } from '../../data/guides/chair'
import { DifficultyBadge } from '../ui/DifficultyBadge'
import { StepList } from '../ui/StepList'
import { StepControls } from '../ui/StepControls'
import { ToolList } from '../ui/ToolList'

export function GuideViewer() {
  const guide = useViewer((s) => s.guide)
  const currentStep = useViewer((s) => s.currentStep)
  const setGuide = useViewer((s) => s.setGuide)

  useEffect(() => {
    setGuide(chairGuide)
  }, [setGuide])

  const nextStep = useViewer((s) => s.nextStep)
  const prevStep = useViewer((s) => s.prevStep)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === 'ArrowRight') nextStep()
      if (e.key === 'ArrowLeft') prevStep()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nextStep, prevStep])

  if (!guide) return null
  const step = guide.steps[currentStep]

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[240px_1fr_280px]">
      {/* Left: step list */}
      <div className="lg:sticky lg:top-6 lg:self-start">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/60">
          Steps
        </h2>
        <StepList />
      </div>

      {/* Center: visual + description */}
      <main id="main" tabIndex={-1} className="space-y-6 focus:outline-none">
        {/* Announces step changes to screen readers, hidden visually */}
        <p role="status" className="sr-only">
          Step {currentStep + 1} of {guide.steps.length}: {step.title}
        </p>

        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <DifficultyBadge level={guide.difficulty} />
            <span className="text-sm text-ink/60">{guide.timeEstimate}</span>
          </div>
          <h1 className="text-2xl font-semibold sm:text-3xl">{guide.title}</h1>
        </header>

        {/* 3D canvas will replace this in Week 3 */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink/5">
          <img
            src={step.fallbackImage}
            alt={`Step ${currentStep + 1}: ${step.title}`}
            className="h-full w-full object-cover"
          />
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-paper">
            Step {currentStep + 1} of {guide.steps.length}
          </span>
        </div>

        <section className="space-y-3 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            {String(currentStep + 1).padStart(2, '0')} — {step.title}
          </h2>
          <p className="text-ink/70">{step.description}</p>
          <StepControls />
        </section>
      </main>

      {/* Right: tools + parts */}
      <aside
        aria-label="Tools and parts"
        className="space-y-6 lg:sticky lg:top-6 lg:self-start"
      >
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/60">
            Tools for this step
          </h2>
          <ToolList tools={step.tools} />
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/60">
            Parts involved
          </h2>
          <ul className="flex flex-wrap gap-1.5">
            {step.highlight.map((part) => (
              <li
                key={part}
                className="rounded-full bg-ink/5 px-2.5 py-0.5 text-xs text-ink/70"
              >
                {part.replace(/_/g, ' ')}
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  )
}