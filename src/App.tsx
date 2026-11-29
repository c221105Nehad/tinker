import { useEffect } from 'react'
import { useViewer } from './stores/viewerStore'
import { chairGuide } from './data/guides/chair'
import { DifficultyBadge } from './components/ui/DifficultyBadge'
import { StepList } from './components/ui/StepList'
import { StepControls } from './components/ui/StepControls'
import { ToolList } from './components/ui/ToolList'

export default function App() {
  const guide = useViewer((s) => s.guide)
  const currentStep = useViewer((s) => s.currentStep)
  const setGuide = useViewer((s) => s.setGuide)

  useEffect(() => {
    setGuide(chairGuide)
  }, [setGuide])

  if (!guide) return null
  const step = guide.steps[currentStep]

  return (
    <div className="mx-auto grid max-w-5xl gap-8 p-8 md:grid-cols-[240px_1fr]">
      <aside>
        <StepList />
      </aside>
      <main className="space-y-4">
        <div className="flex items-center gap-3">
          <DifficultyBadge level={guide.difficulty} />
          <span className="text-sm text-ink/60">{guide.timeEstimate}</span>
        </div>
        <h1 className="text-2xl font-semibold">{step.title}</h1>
        <p className="text-ink/70">{step.description}</p>
        <ToolList tools={step.tools} />
        <StepControls />
      </main>
    </div>
  )
}