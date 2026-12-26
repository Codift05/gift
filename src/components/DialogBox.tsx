import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import type { Line } from '../data/config'
import { audio } from '../audio/audio'
import { ChevronDownIcon, StopSquareIcon } from './Icons'

export type DialogState = { lines: Line[]; onDone?: () => void; key: number }
export type DialogHandle = { advance: () => void }

const CPS = 42 // karakter per detik

/** Kotak dialog RPG: efek ketik, tap/A/Space untuk mempercepat atau lanjut.
 *  Render dengan `key={dialog.key}` agar state ter-reset tiap dialog baru. */
export function DialogBox({ dialog, onClose, ref }: { dialog: DialogState; onClose: () => void; ref: Ref<DialogHandle> }) {
  const [idx, setIdx] = useState(0)
  const [shown, setShown] = useState(0)
  const line = dialog.lines[idx]
  const full = line.text.length
  const timer = useRef(0)
  const closed = useRef(false)

  useEffect(() => {
    const start = performance.now()
    setShown(0)
    const tick = () => {
      const n = Math.min(full, Math.floor(((performance.now() - start) / 1000) * CPS))
      setShown(n)
      if (n < full) timer.current = requestAnimationFrame(tick)
    }
    timer.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(timer.current)
  }, [idx, full])

  const advance = () => {
    if (closed.current) return
    if (shown < full) {
      cancelAnimationFrame(timer.current)
      setShown(full)
      return
    }
    audio.sfx('click')
    if (idx < dialog.lines.length - 1) setIdx(idx + 1)
    else {
      closed.current = true
      onClose()
      dialog.onDone?.()
    }
  }
  useImperativeHandle(ref, () => ({ advance }))

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-30 px-3 pb-[max(.75rem,env(safe-area-inset-bottom))] sm:px-6"
      onPointerDown={(e) => {
        e.stopPropagation()
        advance()
      }}
    >
      <div className="dialog-in mx-auto max-w-2xl rounded-2xl border-[3px] border-ink bg-cream p-1 shadow-[0_6px_0_#3b2418]">
        <div className="relative min-h-[118px] rounded-xl border-2 border-sand/80 px-4 pt-6 pb-4">
          <span className="absolute -top-4 left-3 rounded-lg border-[3px] border-ink bg-rose px-3 py-1 font-pixel text-[11px] tracking-wide text-cream">
            {line.speaker}
          </span>
          <p className="text-[15px] leading-relaxed font-medium text-ink sm:text-base">
            {line.text.slice(0, shown)}
            <span className="invisible">{line.text.slice(shown)}</span>
          </p>
          {shown >= full && (
            <span className="absolute right-4 bottom-2.5 animate-bounce text-ink/70">
              {idx < dialog.lines.length - 1 ? <ChevronDownIcon size={12} /> : <StopSquareIcon size={9} />}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
