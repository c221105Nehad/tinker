import { useEffect } from 'react'
import { useViewer } from './stores/viewerStore'
import { chairGuide } from './data/guides/chair'

export default function App() {
  const guide = useViewer((s) => s.guide)
  const currentStep = useViewer((s) => s.currentStep)
  const setGuide = useViewer((s) => s.setGuide)
  const nextStep = useViewer((s) => s.nextStep)
  const prevStep = useViewer((s) => s.prevStep)

  useEffect(() => {
    setGuide(chairGuide)
  }, [setGuide])

  if (!guide) return null
  const step = guide.steps[currentStep]

  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold">{guide.title}</h1>
      <p className="mt-4 text-sm text-ink/60">
        Step {currentStep + 1} of {guide.steps.length}
      </p>
      <h2 className="mt-1 text-xl">{step.title}</h2>
      <p className="mt-2 max-w-prose">{step.description}</p>
      <div className="mt-6 flex gap-2">
        <button onClick={prevStep} className="rounded bg-ink px-3 py-1 text-paper">
          Prev
        </button>
        <button onClick={nextStep} className="rounded bg-accent px-3 py-1 text-paper">
          Next
        </button>
      </div>
    </div>
  )
}