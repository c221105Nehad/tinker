import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

// Developer tool: add ?fps to the page URL to see it. Counts frames that were actually
// drawn, so an idle scene correctly reads 0 fps once rendering only happens on demand.
export function FpsMeter({ target }: { target: RefObject<HTMLElement | null> }) {
  const gl = useThree((s) => s.gl)
  const frames = useRef(0)

  useFrame(() => {
    frames.current += 1
  })

  useEffect(() => {
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const fps = Math.round((frames.current * 1000) / (now - last))
      frames.current = 0
      last = now
      const { calls, triangles } = gl.info.render
      if (target.current) {
        target.current.textContent = `${fps === 0 ? 'idle' : `${fps} fps`} · ${calls} draw calls · ${triangles} triangles`
      }
    }, 500)
    return () => window.clearInterval(id)
  }, [gl, target])

  return null
}