import { useEffect, useRef, useState } from 'react'
import { config } from '../data/config'
import { itemSpriteStyle } from '../data/assets'
import { audio } from '../audio/audio'
import { HeartIcon, MusicNoteIcon, NextIcon, PauseIcon, PlayIcon, PrevIcon, ReplayIcon } from './Icons'

type Tab = 'letter' | 'motion' | 'music' | 'wishes'
const K = config.keepsake

export function Keepsake({ onReplay }: { onReplay: () => void }) {
  const [tab, setTab] = useState<Tab>('letter')
  return (
    <div className="absolute inset-0 z-10 overflow-hidden bg-[radial-gradient(ellipse_at_top,#4b3566_0%,#2a1f3d_55%,#1c1529_100%)]">
      <div className="sparkle-field pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto flex h-full max-w-xl flex-col px-3 pt-[max(4.25rem,calc(env(safe-area-inset-top)+3.5rem))] pb-[max(.75rem,env(safe-area-inset-bottom))]">
        {/* book / laptop shell */}
        <div className="book-in relative flex min-h-0 flex-1 flex-col rounded-[22px] border-[3px] border-ink bg-[#f3e3c3] p-2 shadow-[0_8px_0_#3b2418,0_20px_60px_rgba(0,0,0,.45)]">
          <div className="absolute -top-9 -left-2 rotate-[-8deg]" style={itemSpriteStyle('penguin', 64)} aria-hidden />
          <div className="absolute -top-8 left-12 rotate-[10deg]" style={itemSpriteStyle('keychain', 52)} aria-hidden />
          <header className="flex items-center justify-center gap-2 pt-1 pb-2">
            <h1 className="font-pixel text-sm text-ink">{K.title}</h1>
          </header>
          <nav className="grid grid-cols-4 gap-1.5" role="tablist">
            {(Object.keys(K.tabs) as Tab[]).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => {
                  audio.sfx('click')
                  setTab(t)
                }}
                className={`rounded-t-xl border-[3px] border-b-0 border-ink px-1 py-2 text-[12px] leading-tight font-bold transition-colors ${
                  tab === t ? 'bg-paper text-ink' : 'bg-sand/70 text-ink/70 hover:bg-sand'
                }`}
              >
                {K.tabs[t]}
              </button>
            ))}
          </nav>
          <section key={tab} className="tab-in min-h-0 flex-1 overflow-hidden rounded-b-xl border-[3px] border-ink bg-paper">
            {tab === 'letter' && <Letter />}
            {tab === 'motion' && <Motion />}
            {tab === 'music' && <Music />}
            {tab === 'wishes' && <Wishes />}
          </section>
        </div>
        <button
          type="button"
          onClick={onReplay}
          className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-xl border-[3px] border-ink bg-cream/90 px-4 py-2 font-pixel text-[10px] text-ink shadow-[0_3px_0_#3b2418] active:translate-y-0.5 active:shadow-none"
        >
          <ReplayIcon size={13} />
          Play again from the start
        </button>
      </div>
    </div>
  )
}

function Letter() {
  const l = K.letter
  return (
    <div className="paper-lines h-full overflow-y-auto overscroll-contain px-5 pt-[22px] pb-5 text-[15px] leading-[28px] text-ink">
      <p className="mb-7 font-bold">{l.greeting}</p>
      {l.paragraphs.map((p, i) => (
        <p key={i} className="mb-7">
          {p}
        </p>
      ))}
      <p className="mt-7">{l.closing}</p>
      <p className="inline-flex items-center gap-1.5 font-pixel text-sm text-rose">
        {l.signature}
        <HeartIcon size={14} className="text-rose" />
      </p>
      <div className="mt-6 flex justify-end gap-2 opacity-90">
        <span style={itemSpriteStyle('penguin', 40)} />
        <span style={itemSpriteStyle('milk', 40)} />
        <span style={itemSpriteStyle('cheese', 40)} />
      </div>
    </div>
  )
}

function Motion() {
  const m = K.motion
  const [missing, setMissing] = useState(false)
  const vidRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = vidRef.current
    if (!v) return
    v.muted = audio.isMuted()
    audio.stopMusic()
    void v.play().catch(() => {
      // autoplay blocked before user gesture; user can tap play on controls
    })
    return audio.subscribe((muted) => {
      if (vidRef.current) vidRef.current.muted = muted
    })
  }, [])

  useEffect(
    () => () => {
      vidRef.current?.pause()
      if (audio.isUnlocked()) audio.startMusic()
    },
    [],
  )

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 overflow-y-auto overscroll-contain px-4 py-5">
      <div className="relative flex aspect-square max-h-[380px] w-full max-w-[360px] flex-col items-center justify-center overflow-hidden rounded-2xl border-[3px] border-ink bg-[#12101a] shadow-[0_6px_0_#3b2418]">
        {missing ? (
          <div className="sparkle-field flex h-full w-full flex-col items-center justify-center gap-3 bg-[linear-gradient(160deg,#2c1e4a_0%,#6e3d62_55%,#c77c72_100%)] px-6 text-center opacity-95">
            <div className="flex items-center gap-2">
              <span style={itemSpriteStyle('penguin', 56)} aria-hidden />
              <span style={itemSpriteStyle('keychain', 48)} aria-hidden />
            </div>
            <p className="font-pixel text-[11px] text-cream">{m.title}</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-night/45 px-3 py-1 text-[11px] font-semibold text-cream/90">
              Motion Graphic space · ready for your video
              <HeartIcon size={11} className="text-rose" />
            </span>
          </div>
        ) : (
          <video
            ref={vidRef}
            src={m.src}
            autoPlay
            controls
            playsInline
            loop
            preload="auto"
            onPlay={() => audio.stopMusic()}
            onPause={() => {
              if (audio.isUnlocked()) audio.startMusic()
            }}
            onError={() => setMissing(true)}
            className="h-full w-full object-contain"
          />
        )}
      </div>
      <div className="text-center">
        <p className="text-[14px] font-bold text-ink">{m.title}</p>
        <p className="inline-flex items-center gap-1 text-[12px] text-ink/65">
          {m.caption}
          <HeartIcon size={11} className="text-rose" />
        </p>
      </div>
    </div>
  )
}

function RoundBtn({ children, onClick, label, big }: { children: React.ReactNode; onClick: () => void; label: string; big?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid place-items-center rounded-full border-[3px] border-ink bg-cream font-pixel text-ink shadow-[0_3px_0_#3b2418] active:translate-y-0.5 active:shadow-none ${
        big ? 'h-14 w-14 bg-rose text-lg text-cream' : 'h-10 w-10 text-xs'
      }`}
    >
      {children}
    </button>
  )
}

const DEMO_LEN = 90
const SLIDE_MS = 5500

function Music() {
  const list = K.playlist
  const el = useRef<HTMLAudioElement>(null)
  const vidRef = useRef<HTMLVideoElement>(null)
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)
  const [dur, setDur] = useState(0)
  const [vol, setVol] = useState(0.8)
  const [demo, setDemo] = useState(false)
  const [view, setView] = useState<'motion' | 'cassette'>('motion')
  const [videoFailed, setVideoFailed] = useState<Record<number, boolean>>({})
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({})
  const [slideIdx, setSlideIdx] = useState(0)
  const track = list[i]
  const lyrics = track.lyrics ?? []
  const photos = (track.motionPhotos ?? []).filter((src) => !brokenPhotos[src])
  const hasVideo = Boolean(track.motionVideo) && !videoFailed[i]
  const hasMotion = Boolean(track.motionVideo || track.motionPhotos?.length || lyrics.length)

  // find currently active synced lyric index based on playback position
  let activeLyric = -1
  for (let k = 0; k < lyrics.length; k++) {
    if (pos >= lyrics[k].t) activeLyric = k
  }

  const playingRef = useRef(false)
  playingRef.current = playing
  const firstMount = useRef(true)

  useEffect(() => {
    const a = el.current!
    a.muted = audio.isMuted()
    a.volume = vol
    audio.stopMusic()
    a.play()
      .then(() => setPlaying(true))
      .catch(() => {
        // autoplay may be blocked if opened directly without gesture
        setPlaying(false)
      })
    return audio.subscribe((m) => (a.muted = m))
  }, [])
  useEffect(() => {
    if (el.current) el.current.volume = vol
    audio.setMusicLevel(vol)
  }, [vol])
  // reload audio element whenever active track changes (skip initial mount)
  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false
      return
    }
    const a = el.current
    if (!a) return
    a.load()
    if (playingRef.current) {
      audio.stopMusic()
      a.play().catch((err: DOMException) => {
        if (err?.name === 'AbortError') return
        setDemo(true)
        setDur(DEMO_LEN)
        audio.startMusic()
      })
    }
  }, [i])
  // sync motion video playback with audio play/pause state
  useEffect(() => {
    const v = vidRef.current
    if (!v || !hasVideo) return
    if (playing && view === 'motion') void v.play().catch(() => {})
    else v.pause()
  }, [playing, hasVideo, i, view])
  // advance built-in Ken Burns photo slideshow while playing
  useEffect(() => {
    if (!playing || photos.length <= 1 || hasVideo || view !== 'motion') return
    const id = setInterval(() => setSlideIdx((s) => (s + 1) % photos.length), SLIDE_MS)
    return () => clearInterval(id)
  }, [playing, photos.length, hasVideo, view])
  // demo track progress (the built-in lo-fi has no timeline of its own)
  useEffect(() => {
    if (!demo || !playing) return
    const id = setInterval(() => setPos((p) => p + 0.25), 250)
    return () => clearInterval(id)
  }, [demo, playing])
  useEffect(() => {
    if (demo && playing && pos >= DEMO_LEN) step(1)
  }, [demo, playing, pos])
  // stop everything when leaving the tab; bring the background music back if unlocked
  useEffect(
    () => () => {
      el.current?.pause()
      vidRef.current?.pause()
      audio.setMusicLevel(1)
      if (audio.isUnlocked()) audio.startMusic()
    },
    [],
  )

  const play = () => {
    audio.unlock()
    const a = el.current!
    a.muted = audio.isMuted()
    a.volume = vol
    setDemo(false)
    audio.stopMusic()
    a.play()
      .then(() => setPlaying(true))
      .catch((err: DOMException) => {
        if (err?.name === 'AbortError') return
        // file belum ada / gagal diputar -> pakai lo-fi bawaan
        setDemo(true)
        setDur(DEMO_LEN)
        audio.startMusic()
        setPlaying(true)
      })
  }
  const pause = () => {
    el.current?.pause()
    if (demo) audio.stopMusic()
    setPlaying(false)
  }
  const step = (d: number) => {
    audio.sfx('click')
    if (demo) audio.stopMusic()
    setPos(0)
    setDur(0)
    setDemo(false)
    setSlideIdx(0)
    setI((v) => (v + d + list.length) % list.length)
  }
  const seekTo = (t: number) => {
    setPos(t)
    if (!demo && el.current) el.current.currentTime = t
  }

  return (
    <div className="flex h-full flex-col items-center justify-between gap-3 overflow-y-auto overscroll-contain px-4 py-4">
      <audio
        ref={el}
        src={track.src}
        preload="auto"
        playsInline
        onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onEnded={() => step(1)}
        onError={() => {
          if (playingRef.current && !demo) {
            setDemo(true)
            setDur(DEMO_LEN)
            audio.startMusic()
          }
        }}
      />

      {/* header strip with title & mode switch */}
      <div className="flex w-full max-w-[360px] items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold leading-tight text-ink">{track.title}</p>
          <p className="truncate text-[12px] text-ink/70">{track.artist}</p>
        </div>
        {hasMotion && (
          <button
            type="button"
            onClick={() => {
              audio.sfx('click')
              setView((v) => (v === 'motion' ? 'cassette' : 'motion'))
            }}
            className="shrink-0 rounded-lg border-2 border-ink bg-cream px-2.5 py-1 font-pixel text-[9px] text-ink shadow-[0_2px_0_#3b2418] active:translate-y-0.5 active:shadow-none"
          >
            {view === 'motion' ? 'CASSETTE' : 'LYRICS'}
          </button>
        )}
      </div>

      {/* Motion Graphic + Synced Lyrics Stage OR Retro Cassette */}
      {hasMotion && view === 'motion' ? (
        <div className="relative flex min-h-[210px] w-full max-w-[360px] flex-1 flex-col justify-end overflow-hidden rounded-2xl border-[3px] border-ink bg-[linear-gradient(160deg,#2c1e4a_0%,#6e3d62_55%,#c77c72_100%)] shadow-[0_6px_0_#3b2418]">
          {/* layer 1: motion video or Ken Burns photo slideshow */}
          {hasVideo ? (
            <video
              ref={vidRef}
              src={track.motionVideo}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoFailed((m) => ({ ...m, [i]: true }))}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : photos.length > 0 ? (
            photos.map((src, idx) => {
              const active = idx === slideIdx % photos.length
              return (
                <img
                  key={src}
                  src={src}
                  alt=""
                  aria-hidden
                  onError={() => setBrokenPhotos((m) => ({ ...m, [src]: true }))}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                    active ? `opacity-100 ${playing ? (idx % 2 ? 'kb-b' : 'kb-a') : ''}` : 'opacity-0'
                  }`}
                />
              )
            })
          ) : (
            <div className="sparkle-field absolute inset-0 flex flex-col items-center justify-center gap-2 pb-14 opacity-90">
              <div className="flex items-center gap-2">
                <span style={itemSpriteStyle('penguin', 44)} aria-hidden />
                <span style={itemSpriteStyle('keychain', 40)} aria-hidden />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-night/45 px-3 py-1 text-[11px] font-semibold text-cream/90">
                Motion Graphic space · ready for your photos
                <HeartIcon size={11} className="text-rose" />
              </span>
            </div>
          )}

          {/* dreamy readability scrim */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(28,21,41,.88)_0%,rgba(28,21,41,.35)_45%,rgba(28,21,41,.12)_100%)]"
          />

          {/* layer 2: synced lyrics overlay */}
          {lyrics.length > 0 && (
            <div className="relative z-10 flex flex-col items-center justify-end gap-1 px-4 pt-6 pb-4 text-center">
              {activeLyric > 0 && (
                <button
                  type="button"
                  onClick={() => seekTo(lyrics[activeLyric - 1].t)}
                  className="line-clamp-1 text-[12px] font-medium text-cream/45 transition-opacity"
                >
                  {lyrics[activeLyric - 1].text}
                </button>
              )}
              <p
                key={activeLyric}
                className="lyric-in min-h-[2.6rem] text-[15px] leading-snug font-bold text-cream [text-shadow:0_2px_8px_rgba(0,0,0,.65)]"
              >
                {activeLyric >= 0 ? lyrics[activeLyric].text : lyrics[0].text}
              </p>
              {activeLyric + 1 < lyrics.length && (
                <button
                  type="button"
                  onClick={() => seekTo(lyrics[activeLyric + 1].t)}
                  className="line-clamp-1 text-[12px] font-medium text-cream/55 transition-opacity"
                >
                  {lyrics[activeLyric + 1].text}
                </button>
              )}
            </div>
          )}

          {/* tiny corner counter */}
          <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-md bg-night/55 px-2 py-0.5 font-pixel text-[9px] text-cream/90">
            {String(i + 1).padStart(2, '0')}/{String(list.length).padStart(2, '0')}
          </span>
        </div>
      ) : (
        /* cassette */
        <div className="my-auto w-full max-w-[320px] rounded-2xl border-[3px] border-ink bg-[#e8b4a0] p-3 shadow-[0_6px_0_#3b2418]">
          <div className="rounded-lg border-[3px] border-ink bg-cream px-3 py-2">
            <p className="truncate text-[15px] font-bold text-ink">{track.title}</p>
            <p className="truncate text-[12px] text-ink/70">{track.artist}</p>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg border-[3px] border-ink bg-[#3b2a35] px-6 py-3">
            {[0, 1].map((r) => (
              <div
                key={r}
                className="reel grid h-12 w-12 place-items-center rounded-full border-[3px] border-cream/80 bg-[#5a4450]"
                style={{ animationPlayState: playing ? 'running' : 'paused' }}
              >
                <div className="h-4 w-4 rounded-full border-2 border-cream/80 bg-[#2a1f2a]" />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between px-1 font-pixel text-[9px] text-ink/70">
            <span>SIDE A</span>
            <span>
              {String(i + 1).padStart(2, '0')}/{String(list.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      )}

      {demo && (
        <p className="inline-flex max-w-[320px] items-center justify-center gap-1.5 text-center text-[11px] text-ink/65">
          Playing special lo-fi version for now
          <MusicNoteIcon size={12} className="text-rose" />
        </p>
      )}

      <div className="w-full max-w-[360px]">
        <input
          type="range"
          min={0}
          max={dur || 1}
          step={0.1}
          value={Math.min(pos, dur || 1)}
          aria-label="Posisi lagu"
          onChange={(e) => seekTo(Number(e.target.value))}
          className="range w-full"
        />
        <div className="flex justify-between font-pixel text-[9px] text-ink/60">
          <span>{fmt(pos)}</span>
          <span>{dur ? fmt(dur) : '--:--'}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <RoundBtn label="Lagu sebelumnya" onClick={() => step(-1)}>
          <PrevIcon size={15} />
        </RoundBtn>
        <RoundBtn big label={playing ? 'Jeda' : 'Putar'} onClick={() => (playing ? pause() : play())}>
          {playing ? <PauseIcon size={20} /> : <PlayIcon size={20} className="translate-x-[1px]" />}
        </RoundBtn>
        <RoundBtn label="Lagu berikutnya" onClick={() => step(1)}>
          <NextIcon size={15} />
        </RoundBtn>
      </div>
      <label className="flex items-center gap-2 text-[12px] font-semibold text-ink/80">
        Vol
        <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(Number(e.target.value))} className="range w-32" />
      </label>
    </div>
  )
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Wishes() {
  const w = K.wishes
  const [i, setI] = useState(0)
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 overflow-y-auto overscroll-contain px-4 py-5">
      <div className="relative h-[300px] w-[min(78vw,290px)]">
        {[2, 1].map((d) => (
          <div
            key={d}
            className="absolute inset-0 rounded-2xl border-[3px] border-ink bg-sand"
            style={{ transform: `translate(${d * 6}px, ${d * 6}px) rotate(${d * 2}deg)` }}
          />
        ))}
        <button
          key={i}
          type="button"
          onClick={() => {
            audio.sfx('heart')
            setI((i + 1) % w.length)
          }}
          className="card-flip absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl border-[3px] border-ink bg-cream px-6 text-center shadow-[0_6px_0_#3b2418]"
        >
          <span style={itemSpriteStyle(i % 2 ? 'penguin' : 'keychain', 56)} />
          <p className="text-[16px] leading-relaxed font-semibold text-ink">{w[i]}</p>
          <span className="font-pixel text-[10px] text-rose">
            {i + 1} / {w.length}
          </span>
        </button>
      </div>
      <p className="text-[12px] text-ink/60">{K.wishHint}</p>
    </div>
  )
}
