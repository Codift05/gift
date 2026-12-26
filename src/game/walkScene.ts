import { config, type Line } from '../data/config'
import { DIR_ROW, sheets, type Dir, type ItemId } from '../data/assets'
import { fountainCenter, spots, walkable, type Pt } from '../data/map'
import { audio } from '../audio/audio'
import { input } from './input'
import type { Assets } from './loader'
import type { Scene, SceneHooks } from './types'
import { drawFrame, drawItem, drawPrompt, drawShadow, drawSparkle } from './draw'
import { drawLighting } from './lighting'

const SPEED = 360
const REACH = 135
const WORLD_W = 1512
const WORLD_H = 2688

type Thing = {
  id: string
  pos: Pt
  item?: ItemId
  visible: () => boolean
  /** Tidak bisa diinteraksi, hanya hiasan */
  passive?: boolean
  onInteract: () => void
}

export class WalkScene implements Scene {
  private t = 0
  private p = { x: spots.spawn.x, y: spots.spawn.y, dir: 'up' as Dir, frame: 0, anim: 0 }
  private cam = { x: 0, y: 0, scale: 1 }
  private things: Thing[] = []
  private taken = new Set<string>()
  private girlAlpha = 0
  private girlShown = false
  private step = 0
  private opening = -1
  private busy = false
  private pops: { x: number; y: number; t: number; item: ItemId }[] = []
  private timers: number[] = []

  constructor(
    private mode: 'ch1' | 'ch3',
    private a: Assets,
    private hooks: SceneHooks,
  ) {
    this.cam.x = this.p.x
    this.cam.y = this.p.y
    if (mode === 'ch1') this.setupCh1()
    else this.setupCh3()
  }

  // ------------------------------------------------------------ chapters

  private say(lines: Line[], then?: () => void) {
    this.busy = true
    this.hooks.say(lines, () => {
      this.busy = false
      then?.()
    })
  }

  private setupCh1() {
    const c = config.chapter1
    const quest = () => {
      const n = ['keychain', 'milk', 'cheese'].filter((k) => this.taken.has(k)).length
      this.hooks.setQuest(n < 3 ? c.quest.replace('{n}', String(n)) : c.allCollected)
      if (n === 3 && !this.girlShown) {
        this.girlShown = true
        audio.sfx('chime')
      }
    }
    const pick = (id: 'keychain' | 'milk' | 'cheese') => ({
      id,
      pos: spots[id],
      item: id,
      visible: () => !this.taken.has(id),
      onInteract: () => {
        this.taken.add(id)
        audio.sfx('pickup')
        this.pops.push({ ...spots[id], t: 0, item: id })
        this.say(c.items[id].pickup, quest)
      },
    })
    this.things = [
      pick('keychain'),
      pick('milk'),
      pick('cheese'),
      {
        id: 'scooter',
        pos: spots.scooter,
        visible: () => true,
        onInteract: () => (this.girlShown ? this.talkGirl() : this.say(c.scooterEarly)),
      },
      { id: 'girl', pos: spots.girl, visible: () => this.girlAlpha > 0.5, onInteract: () => this.talkGirl() },
    ]
    quest()
    this.timers.push(window.setTimeout(() => this.say(c.intro, quest), 450))
  }

  private talkGirl() {
    this.say(config.chapter1.girlArrives, () => {
      this.busy = true
      this.hooks.finish()
    })
  }

  private setupCh3() {
    const c = config.chapter3
    this.girlShown = true
    this.girlAlpha = 1
    this.p.y = spots.spawn.y - 40
    const quest = () => this.hooks.setQuest(`${Math.min(this.step + 1, 3)}/3 · ${c.steps[Math.min(this.step, 2)]}`)
    this.things = [
      {
        id: 'penguin',
        pos: spots.penguin,
        item: 'penguin',
        visible: () => this.step === 0,
        onInteract: () => {
          audio.sfx('pickup')
          this.pops.push({ ...spots.penguin, t: 0, item: 'penguin' })
          this.step = 1
          this.say(c.penguin, quest)
        },
      },
      {
        id: 'key',
        pos: spots.key,
        item: 'key',
        visible: () => this.step === 1,
        onInteract: () => {
          audio.sfx('pickup')
          this.pops.push({ ...spots.key, t: 0, item: 'key' })
          this.step = 2
          this.say(c.key, quest)
        },
      },
      {
        id: 'gift',
        pos: spots.gift,
        item: 'gift',
        visible: () => this.opening < 0,
        onInteract: () => {
          if (this.step === 0) return this.say(c.giftNotYet)
          if (this.step === 1) return this.say(c.giftLocked)
          audio.sfx('unlock')
          this.step = 3
          this.say(c.giftOpen, () => {
            this.busy = true
            this.opening = 0
            audio.sfx('chime')
          })
        },
      },
      { id: 'scooter', pos: spots.scooter, visible: () => true, onInteract: () => this.say(c.scooter) },
      { id: 'girl', pos: spots.girl, visible: () => true, onInteract: () => this.say(c.girlWaiting) },
    ]
    quest()
    this.timers.push(window.setTimeout(() => this.say(c.intro, quest), 450))
  }

  dispose() {
    this.timers.forEach((id) => clearTimeout(id))
    this.timers = []
  }

  // ------------------------------------------------------------ loop

  private nearest(): Thing | null {
    let best: Thing | null = null
    let bd = REACH
    for (const th of this.things) {
      if (!th.visible() || th.passive) continue
      const d = Math.hypot(th.pos.x - this.p.x, (th.pos.y - this.p.y) * 1.3)
      if (d < bd) {
        bd = d
        best = th
      }
    }
    return best
  }

  interact() {
    if (this.busy) return
    const th = this.nearest()
    if (th) {
      audio.sfx('click')
      th.onInteract()
    }
  }

  update(dt: number) {
    this.t += dt
    this.pops = this.pops.filter((p) => (p.t += dt) < 0.9)
    if (this.girlShown && this.girlAlpha < 1) this.girlAlpha = Math.min(1, this.girlAlpha + dt * 1.2)

    if (this.opening >= 0) {
      this.opening += dt
      if (this.opening > 2.2 && this.opening - dt <= 2.2) this.hooks.finish()
      return
    }

    let ix = this.busy ? 0 : input.x
    let iy = this.busy ? 0 : input.y
    const len = Math.hypot(ix, iy)
    if (len > 1) {
      ix /= len
      iy /= len
    }
    const moving = len > 0.15
    if (moving) {
      this.p.dir = Math.abs(ix) > Math.abs(iy) ? (ix > 0 ? 'right' : 'left') : iy > 0 ? 'down' : 'up'
      const nx = this.p.x + ix * SPEED * dt
      const ny = this.p.y + iy * SPEED * dt
      const step = SPEED * dt
      const okX = walkable(nx, this.p.y)
      const okY = walkable(this.p.x, ny)
      if (okX) this.p.x = nx
      if (okY) this.p.y = ny
      // blocked by a curved edge (fountain, plaza wall): slide along it instead of stopping
      if (!okX && Math.abs(ix) > 0.3) {
        for (const d of [-1, 1]) {
          const sy = this.p.y + d * step * 0.8
          if (walkable(nx, sy) && (iy === 0 || Math.sign(iy) === d)) {
            this.p.x = nx
            this.p.y = sy
            break
          }
        }
      } else if (!okY && Math.abs(iy) > 0.3) {
        for (const d of [-1, 1]) {
          const sx = this.p.x + d * step * 0.8
          if (walkable(sx, ny) && (ix === 0 || Math.sign(ix) === d)) {
            this.p.x = sx
            this.p.y = ny
            break
          }
        }
      }
      this.p.anim += dt * 9 * Math.min(1, len)
      this.p.frame = Math.floor(this.p.anim) % 4
    } else {
      this.p.frame = 0
      this.p.anim = 0
    }
  }

  render(g: CanvasRenderingContext2D, vw: number, vh: number) {
    const scale = Math.max(Math.min(vw / 700, vh / 900), vw / WORLD_W, vh / WORLD_H)
    const viewW = vw / scale
    const viewH = vh / scale
    // smooth follow, player slightly below center so you see where you're heading
    const tx = Math.min(Math.max(this.p.x - viewW / 2, 0), WORLD_W - viewW)
    const ty = Math.min(Math.max(this.p.y - viewH * 0.58, 0), WORLD_H - viewH)
    if (this.cam.scale !== scale) {
      this.cam.x = tx
      this.cam.y = ty
      this.cam.scale = scale
    }
    this.cam.x += (tx - this.cam.x) * 0.12
    this.cam.y += (ty - this.cam.y) * 0.12
    const view = { x: this.cam.x, y: this.cam.y, scale }

    g.save()
    g.scale(scale, scale)
    g.translate(-Math.round(view.x * scale) / scale, -Math.round(view.y * scale) / scale)
    g.imageSmoothingEnabled = true
    g.drawImage(this.a.beachWalk, 0, 0, WORLD_W, WORLD_H)
    this.drawAmbient(g)

    // depth-sorted actors
    type D = { y: number; draw: () => void }
    const list: D[] = []
    for (const th of this.things) {
      if (!th.visible()) continue
      if (th.id === 'scooter')
        list.push({
          y: th.pos.y,
          draw: () => {
            const w = 186
            const h = w * (this.a.parkedScooter.height / this.a.parkedScooter.width)
            drawShadow(g, th.pos.x, th.pos.y - 4, 82, 0.3)
            g.save()
            g.imageSmoothingEnabled = false
            g.drawImage(this.a.parkedScooter, th.pos.x - w / 2, th.pos.y - h + 6, w, h)
            g.restore()
          },
        })
      else if (th.id === 'girl')
        list.push({
          y: th.pos.y,
          draw: () => {
            g.save()
            g.globalAlpha = this.girlAlpha
            drawShadow(g, th.pos.x, th.pos.y, 26)
            const bob = Math.floor(this.t * 2) % 2
            drawFrame(g, this.a.girl, sheets.girl, bob ? 2 : 0, DIR_ROW.down, th.pos.x, th.pos.y)
            g.restore()
          },
        })
      else if (th.item) list.push({ y: th.pos.y, draw: () => this.drawPickup(g, th) })
    }
    list.push({
      y: this.p.y,
      draw: () => {
        drawShadow(g, this.p.x, this.p.y, 26)
        drawFrame(g, this.a.boy, sheets.boy, this.p.frame, DIR_ROW[this.p.dir], this.p.x, this.p.y)
      },
    })
    list.sort((a, b) => a.y - b.y).forEach((d) => d.draw())

    for (const p of this.pops) {
      const k = p.t / 0.9
      g.save()
      g.globalAlpha = 1 - k
      drawItem(g, this.a.items, p.item, p.x, p.y - 60 - k * 90, 70)
      g.restore()
    }
    g.restore()

    drawLighting(g, vw, vh, view, this.mode === 'ch3' ? 1 : 0, this.t)

    // highlight active pickups above night overlay so key/penguin/gift stay unmistakably visible
    if (this.mode === 'ch3') {
      g.save()
      g.scale(scale, scale)
      g.translate(-view.x, -view.y)
      g.globalCompositeOperation = 'lighter'
      for (const th of this.things) {
        if (!th.item || !th.visible()) continue
        const pulse = 0.75 + 0.25 * Math.sin(this.t * 4 + th.pos.x)
        const gr = g.createRadialGradient(th.pos.x, th.pos.y - 34, 0, th.pos.x, th.pos.y - 34, 88)
        gr.addColorStop(0, `rgba(255,230,150,${0.32 * pulse})`)
        gr.addColorStop(1, 'rgba(255,230,150,0)')
        g.fillStyle = gr
        g.fillRect(th.pos.x - 88, th.pos.y - 122, 176, 176)
      }
      g.restore()
    }

    // prompts drawn above lighting so they stay readable
    const near = this.busy ? null : this.nearest()
    if (near) {
      const lift = near.id === 'girl' ? 165 : near.id === 'scooter' ? 190 : 95
      g.save()
      g.scale(scale, scale)
      g.translate(-view.x, -view.y)
      drawPrompt(g, near.pos.x, near.pos.y - lift, this.t)
      g.restore()
    } else if (!this.busy && this.opening < 0) {
      this.drawGuideArrow(g, vw, vh, view)
    }

    if (this.opening >= 0) this.drawOpening(g, vw, vh, view)
  }

  /** Panah penunjuk halus supaya tidak bingung cari item berikutnya. */
  private target(): Pt | null {
    if (this.mode === 'ch1') {
      const left = this.things.filter((th) => th.item && th.visible())
      if (left.length) {
        return left.reduce((best, th) => {
          const dBest = Math.hypot(best.pos.x - this.p.x, best.pos.y - this.p.y)
          const dCur = Math.hypot(th.pos.x - this.p.x, th.pos.y - this.p.y)
          return dCur < dBest ? th : best
        }).pos
      }
      return this.girlShown ? spots.girl : null
    }
    if (this.step === 0) return spots.penguin
    if (this.step === 1) return spots.key
    if (this.step === 2) return spots.gift
    return null
  }

  private drawGuideArrow(g: CanvasRenderingContext2D, vw: number, vh: number, view: { x: number; y: number; scale: number }) {
    const tgt = this.target()
    if (!tgt) return
    const tx = (tgt.x - view.x) * view.scale
    const ty = (tgt.y - 36 - view.y) * view.scale
    const px = (this.p.x - view.x) * view.scale
    const py = (this.p.y - 70 - view.y) * view.scale
    const dist = Math.hypot(tx - px, ty - py)
    if (dist < 130) return
    const ang = Math.atan2(ty - py, tx - px)
    const r = Math.min(82, Math.max(58, Math.min(vw, vh) * 0.14))
    const bob = Math.sin(this.t * 6) * 4
    const ax = px + Math.cos(ang) * (r + bob)
    const ay = py + Math.sin(ang) * (r + bob)
    g.save()
    g.translate(ax, ay)
    g.rotate(ang)
    g.fillStyle = '#fff4dc'
    g.strokeStyle = '#3b2418'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(13, 0)
    g.lineTo(-8, -9)
    g.lineTo(-4, 0)
    g.lineTo(-8, 9)
    g.closePath()
    g.fill()
    g.stroke()
    g.restore()
  }

  private drawAmbient(g: CanvasRenderingContext2D) {
    // fountain droplets catching light
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + this.t * 0.4
      const ph = (this.t * 1.6 + i * 0.37) % 1
      const x = fountainCenter.x + Math.cos(a) * 150
      const y = fountainCenter.y + Math.sin(a) * 52 - Math.sin(ph * Math.PI) * 40
      g.fillStyle = `rgba(220,240,255,${0.7 * (1 - ph)})`
      g.fillRect(x, y, 5, 5)
    }
    // glints on the sea
    for (let i = 0; i < 18; i++) {
      const x = (i * 211 + 900) % 1500
      const y = 800 + ((i * 97) % 600)
      const on = Math.sin(this.t * 2 + i * 2.3)
      if (on > 0.6) drawSparkle(g, x, y, 6 * on, 'rgba(255,240,210,.8)')
    }
  }

  private drawPickup(g: CanvasRenderingContext2D, th: Thing) {
    const { x, y } = th.pos
    const sleeping = th.id === 'penguin'
    const bob = sleeping ? 0 : Math.sin(this.t * 3 + x) * 5
    drawShadow(g, x, y, 24, 0.25)
    // glow halo so items are findable
    const glow = g.createRadialGradient(x, y - 30, 0, x, y - 30, 70)
    glow.addColorStop(0, 'rgba(255,236,170,.55)')
    glow.addColorStop(1, 'rgba(255,236,170,0)')
    g.fillStyle = glow
    g.fillRect(x - 70, y - 100, 140, 140)
    const size = th.id === 'gift' ? 84 : 66
    drawItem(g, this.a.items, th.item!, x, y - size / 2 - 4 + bob, size)
    if (sleeping) {
      g.save()
      g.fillStyle = '#fff4dc'
      g.strokeStyle = '#3b2418'
      g.lineWidth = 4
      g.font = '22px Silkscreen, monospace'
      for (let i = 0; i < 3; i++) {
        const ph = (this.t * 0.6 + i / 3) % 1
        g.globalAlpha = 1 - ph
        const zx = x + 30 + ph * 30
        const zy = y - 80 - ph * 50
        g.strokeText('z', zx, zy)
        g.fillText('z', zx, zy)
      }
      g.restore()
    } else if (Math.sin(this.t * 4 + x) > 0.7) {
      drawSparkle(g, x + 26, y - size + 6, 7)
    }
  }

  private drawOpening(g: CanvasRenderingContext2D, vw: number, vh: number, view: { x: number; y: number; scale: number }) {
    const k = Math.min(1, this.opening / 2.2)
    const sx = (spots.gift.x - view.x) * view.scale
    const sy = (spots.gift.y - 40 - view.y) * view.scale
    const r = 40 + k * Math.hypot(vw, vh)
    const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r)
    gr.addColorStop(0, `rgba(255,250,225,${0.4 + k * 0.6})`)
    gr.addColorStop(0.5, `rgba(255,214,150,${0.3 + k * 0.5})`)
    gr.addColorStop(1, `rgba(255,190,140,${k * k})`)
    g.fillStyle = gr
    g.fillRect(0, 0, vw, vh)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + this.opening
      const d = 30 + this.opening * 120 + (i % 3) * 20
      drawSparkle(g, sx + Math.cos(a) * d, sy + Math.sin(a) * d * 0.8, 8 + (i % 4) * 2)
    }
  }
}
