import { Button } from './Button'
import { useViewer } from '../../stores/viewerStore'

export function StepControls() {
  const guide = useViewer((s) => s.guide)
  const currentStep = useViewer((s) => s.currentStep)
  const nextStep = useViewer((s) => s.nextStep)
  const prevStep = useViewer((s) => s.prevStep)

  if (!guide) return null

  const isFirst = currentStep === 0
  const isLast = currentStep === guide.steps.length - 1

  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" onClick={prevStep} disabled={isFirst}>
        Previous
      </Button>
      <Button onClick={nextStep} disabled={isLast}>
        Next step
      </Button>
    </div>
  )
}