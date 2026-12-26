/**
 * Audio tanpa file: BGM lo-fi & SFX disintesis dengan Web Audio API.
 * Lagu sungguhan untuk tab Musik diputar lewat <audio> (lihat Keepsake).
 */

type Sfx = 'click' | 'pickup' | 'bump' | 'chime' | 'blow' | 'unlock' | 'heart'

let ctx: AudioContext | null = null
let master: GainNode
let musicBus: GainNode
let sfxBus: GainNode
let waveGain: GainNode | null = null
let muted = localStorage.getItem('mnr-muted') === '1'
const listeners = new Set<(m: boolean) => void>()

function ensure() {
  if (ctx) return ctx
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 1
  master.connect(ctx.destination)
  musicBus = ctx.createGain()
  musicBus.gain.value = 0.32
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2200
  musicBus.connect(lp).connect(master)
  sfxBus = ctx.createGain()
  sfxBus.gain.value = 0.5
  sfxBus.connect(master)
  return ctx
}

export const audio = {
  /** Panggil dari gesture pengguna pertama (tombol Mulai). */
  unlock() {
    const c = ensure()
    if (c.state === 'suspended') void c.resume()
  },
  isMuted: () => muted,
  isUnlocked: () => ctx !== null && ctx.state === 'running',
  setMuted(m: boolean) {
    muted = m
    localStorage.setItem('mnr-muted', m ? '1' : '0')
    if (ctx) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05)
    listeners.forEach((l) => l(m))
  },
  subscribe(l: (m: boolean) => void) {
    listeners.add(l)
    return () => void listeners.delete(l)
  },
  sfx(name: Sfx) {
    if (!ctx || muted) return
    playSfx(ctx, name)
  },
  startMusic: () => bgm.start(),
  stopMusic: () => bgm.stop(),
  /** Volume musik latar 0..1 (dipakai untuk "ducking"). */
  setMusicLevel(v: number) {
    if (ctx) musicBus.gain.setTargetAtTime(0.32 * v, ctx.currentTime, 0.3)
  },
  setWaves(on: boolean) {
    if (!ctx) return
    if (on && !waveGain) waveGain = startWaves(ctx)
    if (!on && waveGain) {
      const g = waveGain
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.5)
      setTimeout(() => g.disconnect(), 2500)
      waveGain = null
    }
  },
}

// ---------------------------------------------------------------- SFX

function tone(c: AudioContext, freq: number, t: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(sfxBus)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}

function noise(c: AudioContext, t: number, dur: number, freq: number, vol: number, dest: AudioNode = sfxBus) {
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, dur)
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  const g = c.createGain()
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(dest)
  src.start(t)
}

function playSfx(c: AudioContext, name: Sfx) {
  const t = c.currentTime
  switch (name) {
    case 'click':
      tone(c, 880, t, 0.06, 'square', 0.12)
      break
    case 'pickup':
      ;[659, 880, 1319].forEach((f, i) => tone(c, f, t + i * 0.07, 0.16, 'square', 0.12))
      break
    case 'heart':
      ;[784, 1047].forEach((f, i) => tone(c, f, t + i * 0.06, 0.14, 'triangle', 0.2))
      break
    case 'bump':
      tone(c, 140, t, 0.25, 'sine', 0.5, 50)
      noise(c, t, 0.15, 300, 0.4)
      break
    case 'unlock':
      tone(c, 1200, t, 0.05, 'square', 0.15)
      tone(c, 800, t + 0.08, 0.08, 'square', 0.15)
      break
    case 'chime':
      ;[523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(c, f, t + i * 0.09, 0.9, 'triangle', 0.13))
      break
    case 'blow':
      noise(c, t, 0.9, 900, 0.6)
      break
  }
}

function startWaves(c: AudioContext) {
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, 4)
  src.loop = true
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = 500
  const g = c.createGain()
  g.gain.value = 0
  g.gain.setTargetAtTime(0.12, c.currentTime, 1)
  // slow swell like waves on the sea wall
  const lfo = c.createOscillator()
  lfo.frequency.value = 0.12
  const lfoGain = c.createGain()
  lfoGain.gain.value = 0.08
  lfo.connect(lfoGain).connect(g.gain)
  src.connect(f).connect(g).connect(master)
  src.start()
  lfo.start()
  return g
}

// ---------------------------------------------------------------- BGM

/** Progresi lo-fi pelan: Fmaj7 – Em7 – Dm7 – Cmaj7, 72 bpm. */
const CHORDS = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [48, 52, 55, 59],
]
const MELODY = [72, 0, 76, 74, 72, 0, 69, 0, 71, 0, 74, 72, 71, 0, 67, 0, 69, 0, 72, 71, 69, 0, 65, 0, 67, 0, 71, 72, 74, 0, 0, 0]
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12)

const bgm = {
  timer: 0 as number | 0,
  step: 0,
  next: 0,
  start() {
    const c = ensure()
    if (this.timer) return
    this.step = 0
    this.next = c.currentTime + 0.1
    const spb = 60 / 72 / 2 // eighth notes
    this.timer = window.setInterval(() => {
      while (this.next < c.currentTime + 0.25) {
        schedule(c, this.step, this.next, spb)
        this.step = (this.step + 1) % 32
        this.next += spb * (this.step % 2 ? 1.12 : 0.88) // a little swing
      }
    }, 60)
  },
  stop() {
    if (this.timer) clearInterval(this.timer)
    this.timer = 0
  },
}

function schedule(c: AudioContext, step: number, t: number, spb: number) {
  const bar = Math.floor(step / 8)
  if (step % 8 === 0) {
    for (const n of CHORDS[bar]) pad(c, midi(n), t, spb * 8)
    pad(c, midi(CHORDS[bar][0] - 12), t, spb * 8, 0.09)
  }
  const m = MELODY[step]
  if (m) pluck(c, midi(m), t)
  if (step % 2 === 0) noise(c, t, 0.05, 8000, 0.05, musicBus) // soft hat
  if (step % 8 === 4) noise(c, t, 0.12, 1800, 0.12, musicBus) // brushed snare
}

function pad(c: AudioContext, f: number, t: number, dur: number, vol = 0.05) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'triangle'
  o.frequency.value = f
  o.detune.value = (Math.random() - 0.5) * 12
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.4)
  g.gain.linearRampToValueAtTime(0, t + dur)
  o.connect(g).connect(musicBus)
  o.start(t)
  o.stop(t + dur + 0.05)
}

function pluck(c: AudioContext, f: number, t: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.value = f
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.13, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
  o.connect(g).connect(musicBus)
  o.start(t)
  o.stop(t + 1)
}
