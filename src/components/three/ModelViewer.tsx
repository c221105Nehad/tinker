import { Suspense, useCallback, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useCursor, useProgress } from '@react-three/drei'
import { Button } from '../ui/Button'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import { ExplodeToggle } from '../ui/ExplodeToggle'
import { GuideModel } from './GuideModel'
import { CameraRig } from './CameraRig'
import { FpsMeter } from './FpsMeter'
import { DEFAULT_POSITION } from '../../lib/camera'
import { isWebGLAvailable } from '../../lib/webgl'
import { useViewer } from '../../stores/viewerStore'

type Props = {
  modelPath: string
  fallbackImage: string
  alt: string
  forceFallback?: boolean
}

function FallbackImage({ src, alt, note }: { src: string; alt: string; note?: string }) {
  return (
    <div className="relative h-full w-full">
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      {note && (
        <p
          role="status"
          className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-paper"
        >
          {note}
        </p>
      )}
    </div>
  )
}

function Scene3D({ modelPath, alt }: { modelPath: string; alt: string }) {
  const [loaded, setLoaded] = useState(false)
  const [contextLost, setContextLost] = useState(false)
  const [canvasKey, setCanvasKey] = useState(0)
  const meterRef = useRef<HTMLParagraphElement>(null)
  const [showFps] = useState(() => new URLSearchParams(window.location.search).has('fps'))
  const { progress } = useProgress()
  const handleLoaded = useCallback(() => setLoaded(true), [])
  const hoveredPart = useViewer((s) => s.hoveredPart)
  const setSelectedPart = useViewer((s) => s.setSelectedPart)
  const startPosition = useViewer((s) => s.guide?.overview.position) ?? DEFAULT_POSITION

  useCursor(hoveredPart !== null)

  return (
    <>
      <Canvas
        key={canvasKey}
        shadows
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: startPosition, fov: 40 }}
        role="img"
        aria-label={`${alt} (interactive 3D view, drag to rotate)`}
        onPointerMissed={() => setSelectedPart(null)}
        onCreated={({ gl, invalidate }) => {
          // Phones can take the graphics context away (for example when you switch apps).
          // Three.js restores it by itself if allowed, so we only need to tell the visitor.
          const canvas = gl.domElement
          canvas.addEventListener('webglcontextlost', (event) => {
            event.preventDefault()
            setContextLost(true)
          })
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false)
            invalidate()
          })
        }}
      >
        <color attach="background" args={['#f7f7f5']} />
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[3, 5, 2]}
          intensity={2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-2}
          shadow-camera-right={2}
          shadow-camera-top={2}
          shadow-camera-bottom={-2}
        />

        <Suspense fallback={null}>
          <GuideModel path={modelPath} onLoaded={handleLoaded} />
        </Suspense>

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.25} />
        </mesh>

        <CameraRig />
        {showFps && <FpsMeter target={meterRef} />}
      </Canvas>

      {showFps && (
        <p
          ref={meterRef}
          className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-xs text-paper"
        >
          measuring…
        </p>
      )}

      {!loaded && (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-paper/80 text-sm text-ink/70"
        >
          <span>Loading 3D model…</span>
          <span className="text-xs tabular-nums">{Math.round(progress)}%</span>
        </div>
      )}

      {contextLost && (
        <div
          role="alert"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-paper/90 px-4 text-center text-sm text-ink/70"
        >
          <p>The 3D view was interrupted.</p>
          <Button
            onClick={() => {
              setContextLost(false)
              setCanvasKey((k) => k + 1)
            }}
          >
            Reload 3D view
          </Button>
        </div>
      )}

      {loaded && <ExplodeToggle />}
    </>
  )
}

export function ModelViewer({ modelPath, fallbackImage, alt, forceFallback = false }: Props) {
  const [webgl] = useState(isWebGLAvailable)

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink/5">
      {!webgl || forceFallback ? (
        <FallbackImage
          src={fallbackImage}
          alt={alt}
          note="3D isn't available here, showing a still image."
        />
      ) : (
        <ErrorBoundary
          key={modelPath}
          fallback={
            <FallbackImage
              src={fallbackImage}
              alt={alt}
              note="The 3D model couldn't load, showing a still image."
            />
          }
        >
          <Scene3D modelPath={modelPath} alt={alt} />
        </ErrorBoundary>
      )}
    </div>
  )
}