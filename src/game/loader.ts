import { images, sheets, type ImageDef, type SheetDef } from '../data/assets'

export type Drawable = HTMLImageElement | HTMLCanvasElement

/**
 * Hapus latar putih: flood-fill dari tepi gambar, jadi area putih di dalam
 * sprite (perut pinguin, kotak susu) tetap utuh. Dipakai saat runtime jika
 * sebuah sheet ditandai `whiteBg: true`.
 */
export function removeWhiteBackground(img: HTMLImageElement, tol = 34): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0)
  const data = g.getImageData(0, 0, c.width, c.height)
  const d = data.data
  const w = c.width
  const h = c.height
  const seen = new Uint8Array(w * h)
  const isWhite = (i: number) => {
    const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2]
    const mn = Math.min(r, gg, b)
    return mn > 255 - tol && Math.max(r, gg, b) - mn < 30
  }
  const stack: number[] = []
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const i = stack.pop()!
    if (seen[i] || !isWhite(i)) continue
    seen[i] = 1
    d[i * 4 + 3] = 0
    const x = i % w
    if (x > 0) stack.push(i - 1)
    if (x < w - 1) stack.push(i + 1)
    if (i >= w) stack.push(i - w)
    if (i < w * (h - 1)) stack.push(i + w)
  }
  g.putImageData(data, 0, 0)
  return c
}

/** Placeholder rapi jika file aset belum ada. */
function placeholder(w: number, h: number, label: string, cols = 1, rows = 1): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const fw = w / cols
  const fh = h / rows
  const palette = ['#f2c9a0', '#9cc7e8', '#f5a3b8', '#b5d99c', '#f7d77a', '#c8b6e2', '#ffd1a1']
  for (let r = 0; r < rows; r++)
    for (let col = 0; col < cols; col++) {
      const x = col * fw
      const y = r * fh
      g.fillStyle = palette[(r * cols + col) % palette.length]
      g.strokeStyle = '#3b2418'
      g.lineWidth = 3
      const bob = col % 2 ? 2 : 0
      g.beginPath()
      g.roundRect(x + fw * 0.15, y + fh * 0.1 + bob, fw * 0.7, fh * 0.8, 10)
      g.fill()
      g.stroke()
      g.fillStyle = '#3b2418'
      g.font = `${Math.max(10, fw * 0.12)}px monospace`
      g.textAlign = 'center'
      g.fillText(label, x + fw / 2, y + fh / 2)
    }
  return c
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = () => res(null)
    img.src = src
  })
}

export type Assets = {
  boy: Drawable
  girl: Drawable
  scooter: Drawable
  parkedScooter: Drawable
  items: Drawable
  beachWalk: Drawable
  sunset: Drawable
}

async function loadSheet(def: SheetDef, label: string): Promise<Drawable> {
  const img = await loadImage(def.src)
  if (!img) return placeholder(def.frameW * def.cols, def.frameH * def.rows, label, def.cols, def.rows)
  return def.whiteBg ? removeWhiteBackground(img) : img
}

async function loadBg(def: ImageDef, label: string): Promise<Drawable> {
  const img = await loadImage(def.src)
  if (img) return img
  const c = document.createElement('canvas')
  c.width = def.width
  c.height = def.height
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, def.height)
  grad.addColorStop(0, '#6f5d9c')
  grad.addColorStop(0.25, '#f0a070')
  grad.addColorStop(0.36, '#3c6e8f')
  grad.addColorStop(0.4, '#c9b28f')
  grad.addColorStop(1, '#8d7d68')
  g.fillStyle = grad
  g.fillRect(0, 0, def.width, def.height)
  g.fillStyle = 'rgba(0,0,0,.3)'
  g.font = '40px monospace'
  g.fillText(label, 40, 80)
  return c
}

let cache: Promise<Assets> | null = null

export function loadAssets(): Promise<Assets> {
  cache ??= (async () => {
    const [boy, girl, scooter, parkedScooter, items, beachWalk, sunset] = await Promise.all([
      loadSheet(sheets.boy, 'boy'),
      loadSheet(sheets.girl, 'girl'),
      loadSheet(sheets.scooter, 'scooter'),
      loadImage(images.parkedScooter.src).then((img) => img ?? placeholder(images.parkedScooter.width, images.parkedScooter.height, 'scooter')),
      loadSheet(sheets.items, 'item'),
      loadBg(images.beachWalk, 'bg-malalayang-beach-walk'),
      loadBg(images.sunset, 'bg-malalayang-sunset'),
    ])
    return { boy, girl, scooter, parkedScooter, items, beachWalk, sunset }
  })()
  return cache
}
