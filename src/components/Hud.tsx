import { useEffect, useState } from 'react'
import { audio } from '../audio/audio'
import { VolumeOffIcon, VolumeOnIcon } from './Icons'

export function MuteButton({ className = '' }: { className?: string }) {
  const [muted, setMuted] = useState(audio.isMuted())
  useEffect(() => audio.subscribe(setMuted), [])
  return (
    <button
      type="button"
      aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
      onClick={() => {
        audio.unlock()
        audio.setMuted(!muted)
      }}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[3px] border-ink bg-cream text-lg shadow-[0_3px_0_#3b2418] active:translate-y-0.5 active:shadow-none ${className}`}
    >
      {muted ? <VolumeOffIcon size={20} /> : <VolumeOnIcon size={20} />}
    </button>
  )
}

/** Quest tracker ringkas + tombol mute. */
export function Hud({ quest }: { quest: string }) {
  return (
    <div
      data-hud
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start gap-2 px-3 pt-[max(.75rem,env(safe-area-inset-top))]"
    >
      <div className="pointer-events-auto mx-auto flex min-h-11 max-w-[min(32rem,calc(100%-3.5rem))] flex-1 items-center gap-2 rounded-xl border-[3px] border-ink bg-cream/95 px-3 py-1.5 shadow-[0_3px_0_#3b2418]">
        <span className="font-pixel text-[10px] text-rose">QUEST</span>
        <span key={quest} className="quest-in line-clamp-2 text-[13px] leading-snug font-semibold text-ink">
          {quest}
        </span>
      </div>
      <MuteButton className="pointer-events-auto" />
    </div>
  )
}

export function ChapterCard({ title }: { title: string }) {
  return (
    <div key={title} className="chapter-card pointer-events-none absolute inset-x-0 top-1/3 z-20 text-center">
      <span className="inline-block rounded-xl border-[3px] border-ink bg-ink/80 px-5 py-3 font-pixel text-sm text-cream shadow-[0_4px_0_#000]">
        {title}
      </span>
    </div>
  )
}
