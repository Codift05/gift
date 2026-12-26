import { useEffect, useRef } from 'react'
import type { Scene } from '../game/types'

/** Menjalankan loop rAF untuk satu Scene, dengan resolusi mengikuti devicePixelRatio. */
export function GameCanvas({ scene, onTap }: { scene: Scene; onTap?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current!
    const g = c.getContext('2d')!
    let raf = 0
    let last = performance.now()
    let w = 0
    let h = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = c.clientWidth
      h = c.clientHeight
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(c)
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      scene.update(dt)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, h)
      scene.render(g, w, h)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.dispose?.()
    }
  }, [scene])

  return <canvas ref={ref} onPointerDown={onTap} className="absolute inset-0 block h-full w-full touch-none" />
}
