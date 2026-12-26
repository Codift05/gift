import { config, type Line } from '../data/config'
import { sheets } from '../data/assets'
import { audio } from '../audio/audio'
import { input } from './input'
import type { Assets } from './loader'
import type { Scene, SceneHooks } from './types'
import { OUTLINE, drawFrame, drawHeart, drawItem, drawShadow, drawSparkle, wrap } from './draw'
import { vignette } from './lighting'

const DURATION = 22 // detik pada kecepatan penuh (ringkas & seru)
const BASE = 1 // kecepatan normal (unit progres / detik relatif)

type Ent = { kind: 'heart' | 'milk' | 'hole'; x: number; lane: number; hit?: boolean }
type Bubble = { line: Line; t: number; dur: number }

export class RideScene implements Scene {
  private t = 0
  private started = false
  private progress = 0
  private speed = 0
  private slowT = 0
  private shake = 0
  private dist = 0 // px scrolled (screen units)
  private lane = 0.55 // 0 = atas jalan, 1 = bawah
  private ents: Ent[] = []
  private spawnT = 1.2
  private bubble: Bubble | null = null
  private chatIdx = 0
  private chatT = 1.8
  private bumpIdx = 0
  private hearts = 0
  private milks = 0
  private floats: { x: number; y: number; t: number; text: string; heart?: boolean }[] = []
  private ending = false
  private lastPct = -1
  private vw = 390
  private vh = 800
  private timers: number[] = []

  constructor(
    private a: Assets,
    private hooks: SceneHooks,
  ) {
    hooks.setQuest(`${config.ride.quest} · 0%`)
    this.timers.push(window.setTimeout(() => hooks.say([{ speaker: 'Tips', text: config.ride.tutorial }], () => (this.started = true)), 500))
  }

  dispose() {
    this.timers.forEach((id) => clearTimeout(id))
    this.timers = []
  }

  interact() {
    // tombol A = klakson cinta (munculkan hati kecil)
    if (this.started && !this.ending) {
      const { u, sx } = this.layout()
      const sy = this.laneY(this.lane)
      audio.sfx('heart')
      this.floats.push({ x: sx + 40 * u, y: sy - 110 * u, t: 0, text: '', heart: true })
    }
  }

  private layout() {
    const vh = this.vh
    const portrait = this.vh > this.vw
    // in portrait the joystick sits under the road, so stop the road above it
    const roadBot = portrait ? Math.min(vh * 0.93, vh - 190) : vh * 0.93
    const roadTop = portrait ? Math.max(vh * 0.42, roadBot - vh * 0.34) : vh * 0.6
    const u = Math.min((roadBot - roadTop) / 300, this.vw / 420) // unit skala
    return { skyH: roadTop - 58 * u, roadTop, roadBot, u, sx: Math.max(this.vw * 0.28, 90 * u) }
  }

  private laneY(lane: number) {
    const { roadTop, roadBot } = this.layout()
    return roadTop + 30 + lane * (roadBot - roadTop - 40)
  }

  update(dt: number) {
    this.t += dt
    this.floats = this.floats.filter((f) => (f.t += dt) < 1)
    if (this.bubble && (this.bubble.t += dt) > this.bubble.dur) this.bubble = null
    if (!this.started) return

    const { u, sx } = this.layout()
    const target = this.ending ? 0 : this.slowT > 0 ? BASE * 0.6 : BASE
    this.speed += (target - this.speed) * Math.min(1, dt * (this.ending ? 2.4 : 3.0))
    this.slowT = Math.max(0, this.slowT - dt)
    this.shake = Math.max(0, this.shake - dt)

    const pxPerSec = 520 * u * this.speed
    this.dist += pxPerSec * dt
    if (!this.ending) {
      this.progress = Math.min(1, this.progress + (dt * this.speed) / DURATION)
      const pct = Math.floor(this.progress * 100)
      if (pct !== this.lastPct) {
        this.lastPct = pct
        this.hooks.setQuest(`${config.ride.quest} · ${pct}%`)
      }
      if (this.progress >= 1) this.arrive()
    } else if (this.speed < 0.08 && !this.arrived) {
      this.arrived = true
      const lines = [...config.ride.arrive]
      if (this.hearts > 0 || this.milks > 0) {
        lines.splice(1, 0, {
          speaker: config.names.girl,
          text: `Yay! Sepanjang jalan kita dapet ${this.hearts} hati dan ${this.milks} susu kotak!`,
        })
      }
      this.hooks.say(lines, () => this.hooks.finish())
    }

    // steer
    const iy = input.y
    this.lane = Math.min(1, Math.max(0, this.lane + iy * dt * 2.1))

    // spawn
    if (!this.ending && this.progress < 0.94) {
      this.spawnT -= dt * this.speed
      if (this.spawnT <= 0) {
        this.spawnT = 0.55 + Math.random() * 0.55
        const r = Math.random()
        const kind: Ent['kind'] = r < 0.46 ? 'heart' : r < 0.7 ? 'milk' : 'hole'
        this.ents.push({ kind, x: this.vw + 80 * u, lane: Math.round(Math.random() * 4) / 4 })
      }
    }

    for (const e of this.ents) {
      e.x -= pxPerSec * dt
      if (e.hit) continue
      const dx = e.x - (sx + 40 * u)
      if (Math.abs(dx) < 50 * u && Math.abs(e.lane - this.lane) < 0.17) {
        e.hit = true
        const y = this.laneY(e.lane)
        if (e.kind === 'hole') {
          this.slowT = 0.9
          this.shake = 0.35
          audio.sfx('bump')
          const lines = config.ride.bump
          this.showBubble(lines[this.bumpIdx++ % lines.length], 2.6)
        } else if (e.kind === 'heart') {
          this.hearts++
          audio.sfx('heart')
          this.floats.push({ x: e.x, y: y - 40 * u, t: 0, text: config.ride.pickupHeart })
        } else {
          this.milks++
          audio.sfx('pickup')
          this.floats.push({ x: e.x, y: y - 40 * u, t: 0, text: config.ride.pickupMilk })
        }
      }
    }
    this.ents = this.ents.filter((e) => e.x > -100 && !(e.hit && e.kind !== 'hole'))

    // chatter
    this.chatT -= dt
    if (this.chatT <= 0 && !this.bubble && !this.ending) {
      const lines = config.ride.chatter
      if (this.chatIdx < lines.length) this.showBubble(lines[this.chatIdx++], 2.8)
      this.chatT = 3.8
    }
  }

  private arrived = false
  private arrive() {
    this.ending = true
    this.ents = this.ents.filter((e) => e.x > this.vw)
  }

  private showBubble(line: Line, dur: number) {
    this.bubble = { line, t: 0, dur }
  }

  render(g: CanvasRenderingContext2D, vw: number, vh: number) {
    this.vw = vw
    this.vh = vh
    const { skyH, roadTop, roadBot, u, sx } = this.layout()
    const night = smooth(Math.min(1, Math.max(0, (this.progress - 0.25) / 0.7)))
    const shakeX = this.shake > 0 ? Math.sin(this.t * 80) * 4 * this.shake : 0

    g.save()
    g.translate(shakeX, 0)

    // --- sky + sea (parallax, mirrored tiling) ---
    const img = this.a.sunset
    const ih = img.height
    const scale = skyH / ih
    const tw = img.width * scale
    const off = (this.dist * 0.12) % (tw * 2)
    g.imageSmoothingEnabled = true
    for (let x = -off, i = 0; x < vw + tw; x += tw, i++) {
      g.save()
      if (i % 2) {
        g.translate(x + tw, 0)
        g.scale(-1, 1)
        g.drawImage(img, 0, 0, tw + 1, skyH)
      } else g.drawImage(img, x, 0, tw + 1, skyH)
      g.restore()
    }
    // dusk → night tint on sky
    const tint = g.createLinearGradient(0, 0, 0, skyH)
    tint.addColorStop(0, `rgba(40,30,90,${0.75 * night})`)
    tint.addColorStop(1, `rgba(30,40,90,${0.55 * night})`)
    g.fillStyle = tint
    g.fillRect(0, 0, vw, skyH)
    // stars
    if (night > 0.4)
      for (let i = 0; i < 40; i++) {
        const x = (i * 137.5) % vw
        const y = (i * 53.3) % (skyH * 0.45)
        g.fillStyle = `rgba(255,255,230,${(night - 0.4) * (0.5 + 0.5 * Math.sin(this.t * 2 + i))})`
        g.fillRect(x, y, 2, 2)
      }

    // --- sea band between sky image and road ---
    const seaTop = skyH
    const wallTop = roadTop - 46 * u
    const sea = g.createLinearGradient(0, seaTop, 0, wallTop)
    sea.addColorStop(0, mix('#3d7790', '#1d2c55', night))
    sea.addColorStop(1, mix('#2f6a7a', '#16213f', night))
    g.fillStyle = sea
    g.fillRect(0, seaTop, vw, wallTop - seaTop)
    for (let i = 0; i < 22; i++) {
      const x = ((i * 97 - this.dist * 0.35) % (vw + 60) + vw + 60) % (vw + 60) - 30
      const y = seaTop + 8 + ((i * 41) % Math.max(10, wallTop - seaTop - 12))
      g.fillStyle = `rgba(255,${night > 0.5 ? 230 : 220},${night > 0.5 ? 170 : 200},${0.35 + 0.25 * Math.sin(this.t * 3 + i)})`
      g.fillRect(x, y, 14 * u + (i % 3) * 6, 3)
    }

    // --- sea wall + props ---
    const wallH = 46 * u
    g.fillStyle = mix('#9b8f7c', '#4c4658', night)
    g.fillRect(0, wallTop, vw, wallH)
    g.fillStyle = mix('#b8ab95', '#5d566a', night)
    g.fillRect(0, wallTop, vw, 8 * u)
    g.strokeStyle = 'rgba(59,36,24,.45)'
    g.lineWidth = 2
    const bw = 60 * u
    const boff = this.dist % bw
    for (let x = -boff; x < vw; x += bw) {
      g.strokeRect(x, wallTop + 8 * u, bw, wallH / 2 - 4 * u)
      g.strokeRect(x + bw / 2, wallTop + wallH / 2 + 4 * u, bw, wallH / 2 - 4 * u)
    }
    // palms + lamps on the wall
    const spacing = 260 * u
    const poff = this.dist % spacing
    for (let x = -poff, i = Math.floor(this.dist / spacing); x < vw + spacing; x += spacing, i++) {
      if (i % 2) drawPalm(g, x, wallTop + 6 * u, u, night)
      else drawLamp(g, x, wallTop + 6 * u, u, night, this.t)
    }

    // --- road ---
    g.fillStyle = mix('#5a5862', '#34333e', night)
    g.fillRect(0, roadTop, vw, roadBot - roadTop)
    g.fillStyle = mix('#c9bba0', '#6a6274', night)
    g.fillRect(0, roadTop - 6 * u, vw, 8 * u)
    g.fillRect(0, roadBot, vw, vh - roadBot)
    g.fillStyle = 'rgba(255,255,255,.75)'
    const dash = 90 * u
    const doff = this.dist % dash
    const midY = (roadTop + roadBot) / 2
    for (let x = -doff; x < vw; x += dash) g.fillRect(x, midY - 3 * u, dash * 0.5, 6 * u)
    // road speckle
    g.fillStyle = 'rgba(0,0,0,.12)'
    for (let i = 0; i < 30; i++) {
      const x = (((i * 71 - this.dist) % vw) + vw) % vw
      g.fillRect(x, roadTop + ((i * 37) % (roadBot - roadTop)), 4, 3)
    }

    // --- entities + scooter, sorted by lane ---
    const sy = this.laneY(this.lane)
    const draws: { y: number; fn: () => void }[] = []
    for (const e of this.ents) {
      const y = this.laneY(e.lane)
      draws.push({ y, fn: () => this.drawEnt(g, e, y, u) })
    }
    draws.push({ y: sy, fn: () => this.drawScooter(g, sx, sy, u, night) })
    draws.sort((a, b) => a.y - b.y).forEach((d) => d.fn())

    for (const f of this.floats) {
      g.save()
      g.globalAlpha = 1 - f.t
      if (f.heart) {
        drawHeart(g, f.x, f.y - f.t * 40, Math.round(24 * Math.max(u, 0.85)))
      } else {
        g.font = `${Math.round(16 * Math.max(u, 0.8))}px Silkscreen, monospace`
        g.textAlign = 'center'
        g.lineWidth = 4
        g.strokeStyle = OUTLINE
        g.fillStyle = '#ffe8a8'
        g.strokeText(f.text, f.x, f.y - f.t * 40)
        g.fillText(f.text, f.x, f.y - f.t * 40)
      }
      g.restore()
    }
    g.restore()

    // headlight glow at night
    if (night > 0.3) {
      g.save()
      g.globalCompositeOperation = 'lighter'
      const hx = sx + 95 * u
      const hy = sy - 95 * u
      const gr = g.createRadialGradient(hx, hy, 0, hx, hy, 160 * u)
      gr.addColorStop(0, `rgba(255,230,160,${0.3 * night})`)
      gr.addColorStop(1, 'rgba(255,230,160,0)')
      g.fillStyle = gr
      g.fillRect(hx - 160 * u, hy - 160 * u, 320 * u, 320 * u)
      g.restore()
    }
    vignette(g, vw, vh, 0.2 + 0.25 * night)

    // golden-hour warmth that fades out
    if (night < 1) {
      g.save()
      g.globalCompositeOperation = 'soft-light'
      g.fillStyle = `rgba(255,160,80,${0.35 * (1 - night)})`
      g.fillRect(0, 0, vw, vh)
      g.restore()
    }

    this.drawHud(g, vw, u)
    if (this.bubble) this.drawBubble(g, sx, sy - 175 * u, vw, u)
  }

  private drawScooter(g: CanvasRenderingContext2D, x: number, y: number, u: number, night: number) {
    const s = (0.62 * u * 290) / sheets.scooter.frameH
    const frame = Math.floor(this.dist / (40 * u)) % 3
    const bob = frame === 1 ? -1.5 * u : 0
    drawShadow(g, x, y, 70 * u, 0.35)
    // exhaust puffs
    for (let i = 0; i < 4; i++) {
      const ph = (this.t * 2.2 + i / 4) % 1
      g.fillStyle = `rgba(220,220,225,${0.45 * (1 - ph) * Math.min(1, this.speed * 2)})`
      g.beginPath()
      g.arc(x - 70 * u - ph * 60 * u, y - 30 * u - ph * 14 * u, (5 + ph * 10) * u, 0, Math.PI * 2)
      g.fill()
    }
    drawFrame(g, this.a.scooter, sheets.scooter, frame, 0, x, y + bob, s)
    if (night > 0.5) drawSparkle(g, x + 62 * u, y - 112 * u, 5 * u, 'rgba(255,250,210,.9)')
  }

  private drawEnt(g: CanvasRenderingContext2D, e: Ent, y: number, u: number) {
    if (e.kind === 'hole') {
      g.save()
      g.fillStyle = '#2a2630'
      g.strokeStyle = 'rgba(0,0,0,.4)'
      g.lineWidth = 3
      g.beginPath()
      g.ellipse(e.x, y - 6 * u, 38 * u, 12 * u, 0, 0, Math.PI * 2)
      g.fill()
      g.stroke()
      g.fillStyle = 'rgba(255,255,255,.08)'
      g.beginPath()
      g.ellipse(e.x + 8 * u, y - 4 * u, 18 * u, 4 * u, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
      return
    }
    const bob = Math.sin(this.t * 5 + e.x * 0.02) * 5 * u
    drawShadow(g, e.x, y, 16 * u, 0.25)
    if (e.kind === 'heart') drawHeart(g, e.x, y - 40 * u + bob, 36 * u)
    else drawItem(g, this.a.items, 'milk', e.x, y - 42 * u + bob, 54 * u)
  }

  private drawHud(g: CanvasRenderingContext2D, vw: number, u: number) {
    // progress road strip right underneath the HTML quest tracker (safe-area aware)
    const w = Math.min(vw - 40, 420)
    const x = (vw - w) / 2
    const hudEl = document.querySelector('[data-hud]')
    const y = hudEl ? Math.max(76, Math.ceil(hudEl.getBoundingClientRect().bottom + 12)) : 92
    g.save()
    g.fillStyle = 'rgba(255,244,220,.9)'
    g.strokeStyle = OUTLINE
    g.lineWidth = 3
    g.beginPath()
    g.roundRect(x, y, w, 12, 6)
    g.fill()
    g.stroke()
    g.fillStyle = '#f08a7a'
    g.beginPath()
    g.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * this.progress), 8, 4)
    g.fill()
    drawHeart(g, x + w * this.progress, y + 6, 18)
    drawHeart(g, x + 8, y + 27, 15)
    g.font = '13px Silkscreen, monospace'
    g.fillStyle = '#fff4dc'
    g.strokeStyle = OUTLINE
    g.lineWidth = 4
    g.textAlign = 'left'
    const txt = `${this.hearts}   susu ${this.milks}`
    g.strokeText(txt, x + 22, y + 32)
    g.fillText(txt, x + 22, y + 32)
    g.restore()
    void u
  }

  private drawBubble(g: CanvasRenderingContext2D, x: number, y: number, vw: number, u: number) {
    const b = this.bubble!
    const appear = Math.min(1, b.t * 6) * Math.min(1, (b.dur - b.t) * 4)
    const fs = Math.round(Math.max(13, Math.min(16, 15 * u)))
    g.save()
    g.globalAlpha = appear
    g.font = `600 ${fs}px "Plus Jakarta Sans Variable", system-ui, sans-serif`
    const maxW = Math.min(vw - 40, 300)
    const lines = wrap(g, b.line.text, maxW - 24)
    const bw = Math.min(maxW, Math.max(...lines.map((l) => g.measureText(l).width)) + 28)
    const bh = lines.length * (fs + 5) + 34
    const bx = Math.min(Math.max(12, x - bw / 2 + 20), vw - bw - 12)
    const by = y - bh
    g.fillStyle = '#fff6e2'
    g.strokeStyle = OUTLINE
    g.lineWidth = 3
    g.beginPath()
    g.roundRect(bx, by, bw, bh, 12)
    g.fill()
    g.stroke()
    g.beginPath()
    g.moveTo(x + 10, by + bh - 1)
    g.lineTo(x + 18, by + bh + 12)
    g.lineTo(x + 28, by + bh - 1)
    g.fill()
    g.stroke()
    g.fillStyle = '#b4566a'
    g.font = `12px Silkscreen, monospace`
    g.fillText(b.line.speaker, bx + 14, by + 18)
    g.fillStyle = OUTLINE
    g.font = `600 ${fs}px "Plus Jakarta Sans Variable", system-ui, sans-serif`
    lines.forEach((l, i) => g.fillText(l, bx + 14, by + 26 + (i + 1) * (fs + 5) - 4))
    g.restore()
  }
}

// ------------------------------------------------------------ helpers

const smooth = (k: number) => k * k * (3 - 2 * k)

function mix(a: string, b: string, k: number) {
  const pa = parseInt(a.slice(1), 16)
  const pb = parseInt(b.slice(1), 16)
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k)
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`
}

function drawPalm(g: CanvasRenderingContext2D, x: number, base: number, u: number, night: number) {
  g.save()
  g.strokeStyle = OUTLINE
  g.lineWidth = 3
  g.fillStyle = mix('#8a6a48', '#3e3240', night)
  g.beginPath()
  g.moveTo(x - 6 * u, base)
  g.quadraticCurveTo(x + 4 * u, base - 80 * u, x + 16 * u, base - 150 * u)
  g.lineTo(x + 26 * u, base - 148 * u)
  g.quadraticCurveTo(x + 12 * u, base - 80 * u, x + 8 * u, base)
  g.closePath()
  g.fill()
  g.stroke()
  g.fillStyle = mix('#4f9a4a', '#22413a', night)
  const cx = x + 21 * u
  const cy = base - 150 * u
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI + (i / 5) * Math.PI
    g.beginPath()
    g.moveTo(cx, cy)
    g.quadraticCurveTo(cx + Math.cos(a) * 40 * u, cy + Math.sin(a) * 30 * u - 16 * u, cx + Math.cos(a) * 66 * u, cy + Math.sin(a) * 20 * u + 22 * u)
    g.quadraticCurveTo(cx + Math.cos(a) * 34 * u, cy + Math.sin(a) * 20 * u, cx, cy)
    g.fill()
    g.stroke()
  }
  g.restore()
}

function drawLamp(g: CanvasRenderingContext2D, x: number, base: number, u: number, night: number, t: number) {
  g.save()
  g.fillStyle = '#2e2a30'
  g.fillRect(x - 3 * u, base - 130 * u, 6 * u, 130 * u)
  g.fillRect(x - 8 * u, base - 8 * u, 16 * u, 8 * u)
  const on = night > 0.35
  g.fillStyle = on ? '#ffe3a0' : '#d9cfb5'
  g.strokeStyle = OUTLINE
  g.lineWidth = 3
  g.beginPath()
  g.roundRect(x - 10 * u, base - 152 * u, 20 * u, 24 * u, 4)
  g.fill()
  g.stroke()
  if (on) {
    g.globalCompositeOperation = 'lighter'
    const r = 70 * u * (1 + Math.sin(t * 3 + x) * 0.04)
    const gr = g.createRadialGradient(x, base - 140 * u, 0, x, base - 140 * u, r)
    gr.addColorStop(0, `rgba(255,200,110,${0.45 * night})`)
    gr.addColorStop(1, 'rgba(255,200,110,0)')
    g.fillStyle = gr
    g.fillRect(x - r, base - 140 * u - r, r * 2, r * 2)
  }
  g.restore()
}
