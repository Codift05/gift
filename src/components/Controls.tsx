import { useEffect, useRef, useState } from 'react'
import { input } from '../game/input'
import { ChevronDownIcon, ChevronUpIcon } from './Icons'

const R = 56 // radius joystick (px)

/** Joystick virtual (kiri bawah) + tombol A (kanan bawah). */
export function Controls({ onAction, verticalOnly = false }: { onAction: () => void; verticalOnly?: boolean }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const [pressed, setPressed] = useState(false)
  const base = useRef<HTMLDivElement>(null)
  const active = useRef<number | null>(null)

  useEffect(() => () => input.setStick(0, 0), [])

  const move = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId) return
    const r = base.current!.getBoundingClientRect()
    let dx = e.clientX - (r.left + r.width / 2)
    let dy = e.clientY - (r.top + r.height / 2)
    if (verticalOnly) dx = 0
    const d = Math.hypot(dx, dy)
    if (d > R) {
      dx = (dx / d) * R
      dy = (dy / d) * R
    }
    setKnob({ x: dx, y: dy })
    const nx = dx / R
    const ny = dy / R
    input.setStick(Math.abs(nx) < 0.2 ? 0 : nx, Math.abs(ny) < 0.2 ? 0 : ny)
  }
  const end = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId) return
    active.current = null
    setKnob({ x: 0, y: 0 })
    input.setStick(0, 0)
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div
        ref={base}
        aria-label="Joystick"
        className="pointer-events-auto relative h-[140px] w-[140px] touch-none rounded-full border-[3px] border-ink/70 bg-cream/25 shadow-[inset_0_0_0_6px_rgba(255,244,220,.15)] backdrop-blur-[2px]"
        onPointerDown={(e) => {
          active.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {verticalOnly && (
          <>
            <span className="absolute top-2.5 left-1/2 -translate-x-1/2 text-cream/85">
              <ChevronUpIcon size={12} />
            </span>
            <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-cream/85">
              <ChevronDownIcon size={12} />
            </span>
          </>
        )}
        <div
          className="absolute top-1/2 left-1/2 h-16 w-16 rounded-full border-[3px] border-ink bg-cream shadow-[0_4px_0_#3b2418]"
          style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
        />
      </div>
      <button
        type="button"
        aria-label="Aksi"
        className={`pointer-events-auto mb-4 h-[84px] w-[84px] touch-none rounded-full border-[3px] border-ink bg-rose font-pixel text-2xl text-cream transition-transform duration-75 ${
          pressed ? 'translate-y-1 shadow-[0_2px_0_#3b2418]' : 'shadow-[0_6px_0_#3b2418]'
        }`}
        onPointerDown={(e) => {
          e.preventDefault()
          setPressed(true)
          onAction()
        }}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
      >
        A
      </button>
    </div>
  )
}
