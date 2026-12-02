import { useState } from 'react'
import { ModelViewer } from '../components/three/ModelViewer'
import { chairGuide } from '../data/guides/chair'

const cases = [
  { id: 'good', label: 'Chair (works)', path: chairGuide.modelPath, forceFallback: false },
  { id: 'missing', label: 'Missing file', path: '/models/chair/nope.glb', forceFallback: false },
  { id: 'big', label: 'Big model (slow load)', path: '/models/test.glb', forceFallback: false },
  { id: 'nowebgl', label: 'No WebGL', path: chairGuide.modelPath, forceFallback: true },
]

export default function Lab07Viewer() {
  const [activeId, setActiveId] = useState(cases[0].id)
  const active = cases.find((c) => c.id === activeId) ?? cases[0]

  return (
    <div className="mx-auto h-full max-w-3xl space-y-4 overflow-auto p-6">
      <div className="flex flex-wrap gap-2">
        {cases.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveId(c.id)}
            aria-pressed={c.id === activeId}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-sm ${
              c.id === activeId ? 'bg-ink text-paper' : 'bg-ink/5 hover:bg-ink/10'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <ModelViewer
        modelPath={active.path}
        fallbackImage={chairGuide.steps[0].fallbackImage}
        alt="Oak dining chair"
        forceFallback={active.forceFallback}
      />
    </div>
  )
}