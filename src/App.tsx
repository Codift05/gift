import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { config, type Line } from './data/config'
import { itemSpriteStyle } from './data/assets'
import { audio } from './audio/audio'
import { loadAssets, type Assets } from './game/loader'
import { bindKeyboard, input } from './game/input'
import type { Scene, SceneHooks } from './game/types'
import { LandingScene } from './game/landingScene'
import { WalkScene } from './game/walkScene'
import { RideScene } from './game/rideScene'
import { CakeScene } from './game/cakeScene'
import { GameCanvas } from './components/GameCanvas'
import { Controls } from './components/Controls'
import { DialogBox, type DialogHandle, type DialogState } from './components/DialogBox'
import { ChapterCard, Hud, MuteButton } from './components/Hud'
import { Keepsake } from './components/Keepsake'
import { MusicNoteIcon, PlayIcon } from './components/Icons'

type Chapter = 'landing' | 'ch1' | 'ride' | 'ch3' | 'cake' | 'keepsake'
const NEXT: Record<Chapter, Chapter> = { landing: 'ch1', ch1: 'ride', ride: 'ch3', ch3: 'cake', cake: 'keepsake', keepsake: 'landing' }
const TITLES: Partial<Record<Chapter, string>> = {
  ch1: config.chapter1.title,
  ride: config.ride.title,
  ch3: config.chapter3.title,
}
const FADE_MS = 650
/** Lompat langsung ke chapter tertentu saat mengedit: ?chapter=ride */
const START = (new URLSearchParams(location.search).get('chapter') as Chapter | null) ?? 'landing'

export default function App() {
  const [assets, setAssets] = useState<Assets | null>(null)
  const [chapter, setChapter] = useState<Chapter>(START in NEXT ? START : 'landing')
  const [scene, setScene] = useState<Scene | null>(null)
  const [quest, setQuest] = useState('')
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [fade, setFade] = useState(true)
  const [cakeDone, setCakeDone] = useState(false)
  const dialogRef = useRef<DialogHandle>(null)
  const dialogKey = useRef(0)
  const switching = useRef(false)
  const chapterRef = useRef(chapter)
  chapterRef.current = chapter

  useEffect(() => {
    loadAssets().then((a) => {
      setAssets(a)
      setFade(false)
    })
  }, [])

  const goTo = useCallback((next: Chapter) => {
    if (switching.current) return
    switching.current = true
    setFade(true)
    setTimeout(() => {
      input.clear()
      setDialog(null)
      setQuest('')
      setCakeDone(false)
      setChapter(next)
      setFade(false)
      switching.current = false
    }, FADE_MS)
  }, [])

  const hooks = useMemo<SceneHooks>(
    () => ({
      say: (lines: Line[], onDone?: () => void) => setDialog({ lines, onDone, key: ++dialogKey.current }),
      setQuest,
      finish: () => {
        if (chapterRef.current === 'cake') setCakeDone(true)
        else goTo(NEXT[chapterRef.current])
      },
    }),
    [goTo],
  )

  // build the scene for the current chapter
  useEffect(() => {
    if (!assets || chapter === 'keepsake') {
      setScene(null)
      return
    }
    const s =
      chapter === 'landing'
        ? new LandingScene(assets)
        : chapter === 'ch1'
          ? new WalkScene('ch1', assets, hooks)
          : chapter === 'ch3'
            ? new WalkScene('ch3', assets, hooks)
            : chapter === 'ride'
              ? new RideScene(assets, hooks)
              : new CakeScene(assets, hooks)
    setScene(s)
    if (import.meta.env.DEV) (window as unknown as { __scene: Scene }).__scene = s
    audio.setWaves(chapter !== 'cake')
  }, [assets, chapter, hooks])

  const action = useCallback(() => {
    if (dialogRef.current) dialogRef.current.advance()
    else scene?.interact()
  }, [scene])

  useEffect(() => bindKeyboard(action), [action])

  const start = () => {
    audio.unlock()
    audio.sfx('click')
    audio.startMusic()
    goTo('ch1')
  }

  const playable = chapter === 'ch1' || chapter === 'ch3' || chapter === 'ride'

  return (
    <main className="fixed inset-0 overflow-hidden bg-night text-ink select-none">
      {scene && <GameCanvas scene={scene} onTap={chapter === 'cake' && !dialog ? () => scene.interact() : undefined} />}

      {chapter === 'landing' && assets && <Landing onStart={start} />}

      {chapter !== 'landing' && chapter !== 'keepsake' && <Hud quest={quest} />}
      {TITLES[chapter] && !fade && <ChapterCard title={TITLES[chapter]!} />}

      {playable && !dialog && <Controls onAction={action} verticalOnly={chapter === 'ride'} />}

      {chapter === 'cake' && cakeDone && !dialog && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center pb-[max(2rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => {
              audio.sfx('chime')
              goTo('keepsake')
            }}
            className="pop-in rounded-2xl border-[3px] border-ink bg-rose px-6 py-4 font-pixel text-sm text-cream shadow-[0_6px_0_#3b2418] active:translate-y-1 active:shadow-[0_2px_0_#3b2418]"
          >
            {config.cake.openBox}
          </button>
        </div>
      )}

      {chapter === 'keepsake' && (
        <>
          <Keepsake onReplay={() => goTo('landing')} />
          <div className="absolute top-0 right-0 z-20 p-3 pt-[max(.75rem,env(safe-area-inset-top))]">
            <MuteButton />
          </div>
        </>
      )}

      {dialog && <DialogBox key={dialog.key} ref={dialogRef} dialog={dialog} onClose={() => setDialog(null)} />}

      {!assets && (
        <div className="absolute inset-0 z-50 grid place-items-center">
          <div className="flex flex-col items-center gap-3">
            <span className="animate-bounce" style={itemSpriteStyle('penguin', 72)} />
            <p className="font-pixel text-xs text-cream">Memuat...</p>
          </div>
        </div>
      )}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 bg-night transition-opacity ease-in-out"
        style={{ opacity: fade ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
      />
    </main>
  )
}

function Landing({ onStart }: { onStart: () => void }) {
  const L = config.landing
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-between px-6 pt-[max(3rem,calc(env(safe-area-inset-top)+2rem))] pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+1.5rem))]">
      <div className="absolute top-0 right-0 p-3 pt-[max(.75rem,env(safe-area-inset-top))]">
        <MuteButton />
      </div>
      <div className="title-in text-center">
        <h1 className="font-pixel text-[clamp(1.6rem,7vw,3rem)] leading-tight text-cream [text-shadow:3px_3px_0_#3b2418,-1px_-1px_0_#3b2418,1px_-1px_0_#3b2418,-1px_1px_0_#3b2418]">
          {L.title}
        </h1>
        <p className="mt-3 inline-block rounded-lg border-[3px] border-ink bg-cream px-3 py-1.5 font-pixel text-[clamp(.6rem,2.8vw,.85rem)] text-rose shadow-[0_3px_0_#3b2418]">
          {L.subtitle}
        </p>
      </div>
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onStart}
          className="start-pulse inline-flex items-center gap-2.5 rounded-2xl border-[3px] border-ink bg-rose px-7 py-4 font-pixel text-sm text-cream shadow-[0_6px_0_#3b2418] active:translate-y-1 active:shadow-[0_2px_0_#3b2418]"
        >
          <PlayIcon size={16} />
          {L.start}
        </button>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-ink/50 px-3 py-1 text-[12px] font-medium text-cream/90">
          {L.hint}
          <MusicNoteIcon size={13} className="text-cream/90" />
        </p>
        <p className="hidden rounded-full bg-ink/40 px-3 py-1 text-[11px] font-medium text-cream/80 sm:block">
          Desktop: WASD / Panah · Space / Enter
        </p>
      </div>
    </div>
  )
}
