import { lights, stringLights } from '../data/map'

let buf: HTMLCanvasElement | null = null

type View = { x: number; y: number; scale: number }

/**
 * Overlay malam: lapisan gelap kebiruan dengan "lubang" cahaya hangat
 * di sekitar lampu jalan, lampu gantung plaza, dan tugu globe.
 * `night` 0 = golden hour, 1 = malam penuh.
 */
export function drawLighting(g: CanvasRenderingContext2D, vw: number, vh: number, view: View, night: number, t: number) {
  if (night <= 0.01) {
    // golden hour wash
    g.save()
    g.globalCompositeOperation = 'soft-light'
    g.fillStyle = 'rgba(255,170,90,0.35)'
    g.fillRect(0, 0, vw, vh)
    g.restore()
    vignette(g, vw, vh, 0.25)
    return
  }
  const w = Math.ceil(vw / 2)
  const h = Math.ceil(vh / 2)
  buf ??= document.createElement('canvas')
  if (buf.width !== w || buf.height !== h) {
    buf.width = w
    buf.height = h
  }
  const b = buf.getContext('2d')!
  b.globalCompositeOperation = 'source-over'
  b.clearRect(0, 0, w, h)
  b.fillStyle = `rgba(16,18,52,${0.62 * night})`
  b.fillRect(0, 0, w, h)

  const toScreen = (x: number, y: number) => [((x - view.x) * view.scale) / 2, ((y - view.y) * view.scale) / 2]
  b.globalCompositeOperation = 'destination-out'
  const hole = (x: number, y: number, r: number, a: number) => {
    const [sx, sy] = toScreen(x, y)
    const rr = (r * view.scale) / 2
    if (sx < -rr || sy < -rr || sx > w + rr || sy > h + rr) return
    const gr = b.createRadialGradient(sx, sy, 0, sx, sy, rr)
    gr.addColorStop(0, `rgba(0,0,0,${a})`)
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    b.fillStyle = gr
    b.fillRect(sx - rr, sy - rr, rr * 2, rr * 2)
  }
  for (const l of lights) hole(l.x, l.y, l.r * (1 + Math.sin(t * 2 + l.x) * 0.03), l.strength ?? 0.9)
  for (const s of stringLights) hole(s.x, s.y, 60, 0.5)
  g.save()
  g.imageSmoothingEnabled = true
  g.drawImage(buf, 0, 0, vw, vh)

  // warm additive glow
  g.globalCompositeOperation = 'lighter'
  for (const l of lights) {
    const sx = (l.x - view.x) * view.scale
    const sy = (l.y - view.y) * view.scale
    const r = l.r * 0.7 * view.scale
    if (sx < -r || sy < -r || sx > vw + r || sy > vh + r) continue
    const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r)
    gr.addColorStop(0, `rgba(255,180,90,${0.22 * night})`)
    gr.addColorStop(1, 'rgba(255,180,90,0)')
    g.fillStyle = gr
    g.fillRect(sx - r, sy - r, r * 2, r * 2)
  }
  stringLights.forEach((s, i) => {
    const flick = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7)
    const sx = (s.x - view.x) * view.scale
    const sy = (s.y - view.y) * view.scale
    const r = 26 * view.scale
    const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r)
    gr.addColorStop(0, `rgba(255,220,140,${0.35 * night * flick})`)
    gr.addColorStop(1, 'rgba(255,220,140,0)')
    g.fillStyle = gr
    g.fillRect(sx - r, sy - r, r * 2, r * 2)
  })
  g.restore()
  vignette(g, vw, vh, 0.35 * night)
}

export function vignette(g: CanvasRenderingContext2D, vw: number, vh: number, a: number) {
  const r = Math.hypot(vw, vh) / 2
  const gr = g.createRadialGradient(vw / 2, vh / 2, r * 0.45, vw / 2, vh / 2, r)
  gr.addColorStop(0, 'rgba(20,10,30,0)')
  gr.addColorStop(1, `rgba(20,10,30,${a})`)
  g.fillStyle = gr
  g.fillRect(0, 0, vw, vh)
}
