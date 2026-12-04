import { Suspense, useCallback, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useCursor, useProgress } from '@react-three/drei'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import { GuideModel } from './GuideModel'
import { isWebGLAvailable } from '../../lib/webgl'
import { useViewer } from '../../stores/viewerStore'
import { CameraRig } from './CameraRig'
import { ExplodeToggle } from '../ui/ExplodeToggle'
import { DEFAULT_POSITION } from '../../lib/camera'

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
  const { progress } = useProgress()
  const handleLoaded = useCallback(() => setLoaded(true), [])
  const hoveredPart = useViewer((s) => s.hoveredPart)
  const setSelectedPart = useViewer((s) => s.setSelectedPart)
  const startPosition = useViewer((s) => s.guide?.overview.position) ?? DEFAULT_POSITION

  useCursor(hoveredPart !== null)

  return (
    <>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: startPosition, fov: 40 }}
        role="img"
        aria-label={`${alt} (interactive 3D view, drag to rotate)`}
        onPointerMissed={() => setSelectedPart(null)}
      >
        <color attach="background" args={['#f7f7f5']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 2]} intensity={2} castShadow />

        <Suspense fallback={null}>
          <GuideModel path={modelPath} onLoaded={handleLoaded} />
        </Suspense>

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.25} />
        </mesh>

        <CameraRig />
      </Canvas>

      {!loaded && (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-paper/80 text-sm text-ink/70"
        >
          <span>Loading 3D model…</span>
          <span className="text-xs tabular-nums">{Math.round(progress)}%</span>
        </div>
      )}

      {loaded && <ExplodeToggle />}
    </>
  )
}
export function ModelViewer({ modelPath, fallbackImage, alt, forceFallback = false }: Props) {
  // console.log('ModelViewer got:', { forceFallback, modelPath })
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