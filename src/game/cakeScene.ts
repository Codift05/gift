import { config } from '../data/config'
import { ITEM, sheets } from '../data/assets'
import { audio } from '../audio/audio'
import type { Assets } from './loader'
import type { Scene, SceneHooks } from './types'
import { OUTLINE, drawSparkle, wrap } from './draw'
import { vignette } from './lighting'

/** Posisi api lilin di dalam sel ikon kue (128×128), diukur dari items-sheet.png. */
const FLAME = { x: 64.5, y: 16, w: 16, h: 18 }

type Confetto = { x: number; y: number; vx: number; vy: number; r: number; vr: number; c: string; s: number }
const COLORS = ['#f5a3b8', '#ffe08a', '#9cd3f0', '#ffffff', '#b5e0a0', '#f08a7a']

export class CakeScene implements Scene {
  private t = 0
  private blown = -1
  private smoke: { x: number; y: number; t: number; dx: number }[] = []
  private confetti: Confetto[] = []
  private vw = 0
  private vh = 0
  private timers: number[] = []

  constructor(
    private a: Assets,
    private hooks: SceneHooks,
  ) {
    hooks.setQuest(config.cake.quest)
  }

  interact() {
    if (this.blown >= 0 || this.t < 0.5) return
    this.blown = 0
    audio.sfx('blow')
    this.timers.push(window.setTimeout(() => audio.sfx('chime'), 450))
    for (let i = 0; i < 140; i++) {
      this.confetti.push({
        x: this.vw / 2 + (Math.random() - 0.5) * 60,
        y: this.vh * 0.45,
        vx: (Math.random() - 0.5) * 520,
        vy: -260 - Math.random() * 480,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 10,
        c: COLORS[i % COLORS.length],
        s: 5 + Math.random() * 5,
      })
    }
    this.timers.push(window.setTimeout(() => this.hooks.say(config.cake.blown, () => this.hooks.finish()), 1000))
  }

  dispose() {
    this.timers.forEach((id) => clearTimeout(id))
    this.timers = []
  }

  update(dt: number) {
    this.t += dt
    if (this.blown >= 0) {
      this.blown += dt
      if (this.blown < 1.6 && Math.random() < dt * 14) this.smoke.push({ x: 0, y: 0, t: 0, dx: (Math.random() - 0.5) * 16 })
    }
    this.smoke = this.smoke.filter((s) => (s.t += dt) < 2.2)
    for (const c of this.confetti) {
      c.vy += 520 * dt
      c.vx *= 1 - dt * 1.2
      c.vy = Math.min(c.vy, 140)
      c.x += c.vx * dt + Math.sin(this.t * 4 + c.r) * 0.6
      c.y += c.vy * dt
      c.r += c.vr * dt
    }
    this.confetti = this.confetti.filter((c) => c.y < this.vh + 40)
  }

  render(g: CanvasRenderingContext2D, vw: number, vh: number) {
    this.vw = vw
    this.vh = vh
    // warm night backdrop with bokeh
    const bg = g.createLinearGradient(0, 0, 0, vh)
    bg.addColorStop(0, '#241a3d')
    bg.addColorStop(0.6, '#3b2546')
    bg.addColorStop(1, '#4a2c3a')
    g.fillStyle = bg
    g.fillRect(0, 0, vw, vh)
    for (let i = 0; i < 26; i++) {
      const x = (i * 157.3) % vw
      const y = ((i * 91.7) % (vh * 0.8)) + 10
      const r = 10 + (i % 5) * 8
      const a = 0.08 + 0.06 * Math.sin(this.t * 0.8 + i)
      const gr = g.createRadialGradient(x, y, 0, x, y, r)
      gr.addColorStop(0, `rgba(255,${190 + (i % 3) * 20},120,${a * 2})`)
      gr.addColorStop(1, 'rgba(255,200,120,0)')
      g.fillStyle = gr
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }

    const size = Math.min(vw * 0.78, vh * 0.46, 360)
    const cx = vw / 2
    const cy = vh * 0.44
    const k = size / sheets.items.frameW
    const left = cx - size / 2
    const top = cy - size / 2
    const lit = this.blown < 0
    const flameX = left + FLAME.x * k
    const flameY = top + FLAME.y * k

    // candle glow
    if (lit || this.blown < 0.4) {
      const a = lit ? 1 : 1 - this.blown / 0.4
      const r = size * (0.9 + Math.sin(this.t * 9) * 0.03)
      const gr = g.createRadialGradient(flameX, flameY, 0, flameX, flameY, r)
      gr.addColorStop(0, `rgba(255,200,110,${0.42 * a})`)
      gr.addColorStop(1, 'rgba(255,200,110,0)')
      g.fillStyle = gr
      g.fillRect(flameX - r, flameY - r, r * 2, r * 2)
    }

    // plate shadow
    g.fillStyle = 'rgba(0,0,0,.3)'
    g.beginPath()
    g.ellipse(cx, top + size * 0.93, size * 0.42, size * 0.07, 0, 0, Math.PI * 2)
    g.fill()

    // cake sprite with the painted flame clipped out (we animate our own)
    g.save()
    g.imageSmoothingEnabled = false
    g.beginPath()
    g.rect(left, top, size, size)
    g.rect(flameX - (FLAME.w / 2) * k, top, FLAME.w * k, (FLAME.y + FLAME.h / 2 - 1) * k)
    g.clip('evenodd')
    const d = sheets.items
    g.drawImage(this.a.items, ITEM.cake * d.frameW, 0, d.frameW, d.frameH, left, top, size, size)
    g.restore()
    // wick
    g.fillStyle = '#3b2418'
    g.fillRect(flameX - k, flameY + 4 * k, 2 * k, 4 * k)

    if (lit) this.drawFlame(g, flameX, flameY + 6 * k, k)
    for (const s of this.smoke) {
      const p = s.t / 2.2
      g.fillStyle = `rgba(220,215,225,${0.5 * (1 - p)})`
      g.beginPath()
      g.arc(flameX + s.dx * p * k + Math.sin(s.t * 3) * 3 * k, flameY - p * 60 * k, (2 + p * 6) * k, 0, Math.PI * 2)
      g.fill()
    }
    if (lit)
      for (let i = 0; i < 4; i++) {
        const a = this.t * 0.7 + (i * Math.PI) / 2
        if (Math.sin(this.t * 2 + i) > 0.3) drawSparkle(g, cx + Math.cos(a) * size * 0.55, cy + Math.sin(a) * size * 0.35, 6)
      }

    for (const c of this.confetti) {
      g.save()
      g.translate(c.x, c.y)
      g.rotate(c.r)
      g.fillStyle = c.c
      g.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2)
      g.restore()
    }
    vignette(g, vw, vh, 0.45)

    // instruction caption under the cake, fades away once blown
    const capA = lit ? Math.min(1, this.t * 1.5) : Math.max(0, 1 - this.blown * 2)
    if (capA > 0) {
      g.save()
      g.globalAlpha = capA * (0.85 + 0.15 * Math.sin(this.t * 2))
      g.font = '600 17px "Plus Jakarta Sans Variable", system-ui, sans-serif'
      g.textAlign = 'center'
      g.fillStyle = '#fff4dc'
      g.strokeStyle = OUTLINE
      g.lineWidth = 5
      g.lineJoin = 'round'
      const lines = wrap(g, config.cake.instruction, Math.min(vw - 48, 420))
      lines.forEach((l, i) => {
        const y = top + size + 40 + i * 26
        g.strokeText(l, cx, y)
        g.fillText(l, cx, y)
      })
      g.restore()
    }
  }

  private drawFlame(g: CanvasRenderingContext2D, x: number, base: number, k: number) {
    const f = Math.sin(this.t * 13) * 0.12 + Math.sin(this.t * 7.3) * 0.08
    const h = (13 + f * 10) * k
    const w = 5.5 * k
    const sway = Math.sin(this.t * 5) * 1.2 * k
    g.save()
    g.fillStyle = '#ff9a3c'
    g.beginPath()
    g.moveTo(x - w, base)
    g.quadraticCurveTo(x - w * 1.1, base - h * 0.5, x + sway, base - h)
    g.quadraticCurveTo(x + w * 1.1, base - h * 0.5, x + w, base)
    g.quadraticCurveTo(x, base + w * 0.6, x - w, base)
    g.fill()
    g.fillStyle = '#ffe9a6'
    g.beginPath()
    g.ellipse(x + sway * 0.4, base - h * 0.32, w * 0.5, h * 0.3, 0, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
}
