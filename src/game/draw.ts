import { ITEM, sheets, type ItemId, type SheetDef } from '../data/assets'
import type { Drawable } from './loader'

export const OUTLINE = '#3b2418'

/** Gambar satu frame sprite; (x, y) = titik bawah-tengah (kaki). */
export function drawFrame(
  g: CanvasRenderingContext2D,
  img: Drawable,
  def: SheetDef,
  col: number,
  row: number,
  x: number,
  y: number,
  scale = 1,
  flip = false,
) {
  const w = def.frameW * scale
  const h = def.frameH * scale
  g.save()
  g.imageSmoothingEnabled = false
  if (flip) {
    g.translate(x, 0)
    g.scale(-1, 1)
    g.translate(-x, 0)
  }
  g.drawImage(img, col * def.frameW, row * def.frameH, def.frameW, def.frameH, x - w / 2, y - h, w, h)
  g.restore()
}

export function drawItem(g: CanvasRenderingContext2D, img: Drawable, id: ItemId, cx: number, cy: number, size: number) {
  const d = sheets.items
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(img, ITEM[id] * d.frameW, 0, d.frameW, d.frameH, cx - size / 2, cy - size / 2, size, size)
  g.restore()
}

export function drawShadow(g: CanvasRenderingContext2D, x: number, y: number, rx: number, alpha = 0.28) {
  g.save()
  g.fillStyle = `rgba(30,18,30,${alpha})`
  g.beginPath()
  g.ellipse(x, y, rx, rx * 0.32, 0, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

/** Kilau 4-titik bergaya pixel. */
export function drawSparkle(g: CanvasRenderingContext2D, x: number, y: number, s: number, color = '#fff6c8') {
  g.save()
  g.fillStyle = color
  const p = Math.max(2, Math.round(s / 4))
  g.fillRect(x - p / 2, y - s, p, s * 2)
  g.fillRect(x - s, y - p / 2, s * 2, p)
  g.restore()
}

/** Motor matic krem terparkir (digambar prosedural, menghadap kiri). */
export function drawParkedScooter(g: CanvasRenderingContext2D, x: number, y: number, s = 1) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.lineWidth = 4
  g.strokeStyle = OUTLINE
  drawShadow(g, 0, 0, 82, 0.3)
  // wheels
  for (const wx of [-52, 50]) {
    g.fillStyle = '#2b2326'
    g.beginPath()
    g.arc(wx, -22, 22, 0, Math.PI * 2)
    g.fill()
    g.stroke()
    g.fillStyle = '#b9bcc4'
    g.beginPath()
    g.arc(wx, -22, 9, 0, Math.PI * 2)
    g.fill()
  }
  // body
  g.fillStyle = '#eadcbd'
  g.beginPath()
  g.moveTo(-74, -34)
  g.quadraticCurveTo(-78, -80, -48, -96)
  g.lineTo(-40, -132)
  g.lineTo(-24, -132)
  g.lineTo(-26, -78)
  g.quadraticCurveTo(-10, -44, 20, -44)
  g.lineTo(24, -70)
  g.quadraticCurveTo(66, -88, 80, -46)
  g.quadraticCurveTo(82, -30, 70, -28)
  g.lineTo(-60, -28)
  g.closePath()
  g.fill()
  g.stroke()
  // seat
  g.fillStyle = '#6b4a35'
  g.beginPath()
  g.roundRect(4, -86, 70, 16, 8)
  g.fill()
  g.stroke()
  // handlebar + mirror + headlight
  g.beginPath()
  g.moveTo(-46, -134)
  g.lineTo(-14, -140)
  g.stroke()
  g.fillStyle = '#c9ccd3'
  g.beginPath()
  g.arc(-12, -154, 7, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  g.fillStyle = '#fff4c4'
  g.beginPath()
  g.arc(-46, -112, 9, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  // helmets hanging: dark one + pink panda one
  g.fillStyle = '#3a3a2e'
  g.beginPath()
  g.arc(26, -100, 14, Math.PI, 0)
  g.fill()
  g.stroke()
  g.fillStyle = '#f3b8c8'
  g.beginPath()
  g.arc(56, -100, 14, Math.PI, 0)
  g.fill()
  g.stroke()
  g.fillStyle = '#222'
  g.beginPath()
  g.arc(46, -112, 5, 0, Math.PI * 2)
  g.arc(66, -112, 5, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

/** Hati pixel kecil. */
export function drawHeart(g: CanvasRenderingContext2D, x: number, y: number, size: number, color = '#ff5d7a') {
  const map = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000']
  const p = size / 8
  g.save()
  g.fillStyle = OUTLINE
  for (let r = 0; r < map.length; r++)
    for (let c = 0; c < 8; c++)
      if (map[r][c] === '1') g.fillRect(x - size / 2 + c * p - p * 0.4, y - size / 2 + r * p - p * 0.4, p * 1.8, p * 1.8)
  g.fillStyle = color
  for (let r = 0; r < map.length; r++)
    for (let c = 0; c < 8; c++) if (map[r][c] === '1') g.fillRect(x - size / 2 + c * p, y - size / 2 + r * p, p + 0.5, p + 0.5)
  g.fillStyle = 'rgba(255,255,255,.8)'
  g.fillRect(x - size / 2 + p, y - size / 2 + p, p, p)
  g.restore()
}

/** Tanda interaksi "A" di atas objek. */
export function drawPrompt(g: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const bob = Math.sin(t * 5) * 4
  g.save()
  g.translate(x, y + bob)
  g.fillStyle = '#fff4dc'
  g.strokeStyle = OUTLINE
  g.lineWidth = 4
  g.beginPath()
  g.roundRect(-18, -18, 36, 32, 8)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(-6, 14)
  g.lineTo(0, 22)
  g.lineTo(6, 14)
  g.fill()
  g.fillStyle = OUTLINE
  g.font = '18px Silkscreen, monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('A', 0, -1)
  g.restore()
}

/** Pecah teks menjadi baris yang muat dalam maxW. */
export function wrap(g: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(' ')
  const out: string[] = []
  let cur = ''
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w
    if (g.measureText(test).width > maxW && cur) {
      out.push(cur)
      cur = w
    } else cur = test
  }
  if (cur) out.push(cur)
  return out
}
