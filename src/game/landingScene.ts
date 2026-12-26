import { fountainCenter, stringLights } from '../data/map'
import type { Assets } from './loader'
import type { Scene } from './types'
import { drawSparkle } from './draw'
import { vignette } from './lighting'

/** Latar landing: peta beach walk dengan kilau air, lampu gantung berkedip, pan pelan. */
export class LandingScene implements Scene {
  private t = 0
  constructor(private a: Assets) {}
  interact() {}
  update(dt: number) {
    this.t += dt
  }
  render(g: CanvasRenderingContext2D, vw: number, vh: number) {
    const img = this.a.beachWalk
    const W = img.width
    const H = img.height
    // focus on the sky/globe band, cover the viewport
    const focusY = H * 0.33
    const scale = Math.max(vw / W, vh / (H * 0.62))
    const pan = Math.sin(this.t * 0.08) * 20
    const ox = vw / 2 - (W / 2 + pan) * scale
    const oy = Math.min(0, Math.max(vh - H * scale, vh * 0.48 - focusY * scale))
    g.save()
    g.imageSmoothingEnabled = true
    g.translate(ox, oy)
    g.scale(scale, scale)
    g.drawImage(img, 0, 0)
    // sea glints
    for (let i = 0; i < 40; i++) {
      const x = (i * 173 + 300) % W
      const y = 620 + ((i * 89) % 600)
      const on = Math.sin(this.t * 1.7 + i * 2.1)
      if (on > 0.55) drawSparkle(g, x, y, 7 * on, 'rgba(255,236,200,.85)')
    }
    // string lights twinkle
    g.globalCompositeOperation = 'lighter'
    stringLights.forEach((s, i) => {
      const f = 0.5 + 0.5 * Math.sin(this.t * 2.4 + i * 1.3)
      const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, 30)
      gr.addColorStop(0, `rgba(255,214,140,${0.55 * f})`)
      gr.addColorStop(1, 'rgba(255,214,140,0)')
      g.fillStyle = gr
      g.fillRect(s.x - 30, s.y - 30, 60, 60)
    })
    g.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2
      const ph = (this.t * 1.4 + i * 0.29) % 1
      const x = fountainCenter.x + Math.cos(a) * 150
      const y = fountainCenter.y + Math.sin(a) * 50 - Math.sin(ph * Math.PI) * 45
      g.fillStyle = `rgba(225,242,255,${0.8 * (1 - ph)})`
      g.fillRect(x, y, 6, 6)
    }
    g.restore()
    // warm sky wash
    const gr = g.createLinearGradient(0, 0, 0, vh)
    gr.addColorStop(0, 'rgba(60,30,90,.25)')
    gr.addColorStop(0.5, 'rgba(255,150,90,.08)')
    gr.addColorStop(1, 'rgba(30,15,40,.55)')
    g.fillStyle = gr
    g.fillRect(0, 0, vw, vh)
    vignette(g, vw, vh, 0.4)
  }
}
