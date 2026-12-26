/**
 * Koordinat peta Malalayang Beach Walk, dalam piksel gambar
 * bg-malalayang-beach-walk.jpg (1512 × 2688).
 */

export type Pt = { x: number; y: number }
type Ellipse = { cx: number; cy: number; rx: number; ry: number }

/** Promenade utama (diagonal dari bawah-kanan ke kiri-atas). */
const promenade: [number, number][] = [
  [0, 1096], [438, 1137], [480, 1357], [751, 1461], [866, 1503], [918, 1628],
  [1064, 1899], [1231, 2139], [1357, 2379], [1461, 2609], [1461, 2682],
  [856, 2682], [668, 2212], [532, 1878], [407, 1565], [292, 1409], [146, 1304], [0, 1237],
]
/** Lantai plaza di dalam dinding batu, termasuk tangga di sisi kiri. */
const plaza: [number, number][] = [
  [470, 1200], [560, 1140], [700, 1115], [900, 1110], [1060, 1120], [1180, 1150],
  [1260, 1200], [1290, 1270], [1260, 1340], [1150, 1395], [980, 1425], [800, 1425],
  [720, 1480], [560, 1430], [460, 1350], [440, 1270],
]
const fountain: Ellipse = { cx: 882, cy: 1237, rx: 235, ry: 94 }

function inPoly(x: number, y: number, poly: [number, number][]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const inEllipse = (x: number, y: number, e: Ellipse) =>
  ((x - e.cx) / e.rx) ** 2 + ((y - e.cy) / e.ry) ** 2 <= 1

/** Titik kaki karakter boleh berada di sini? */
export function walkable(x: number, y: number) {
  if (inEllipse(x, y, fountain)) return false
  return inPoly(x, y, promenade) || inPoly(x, y, plaza)
}

export const spots = {
  spawn: { x: 939, y: 2348 },
  scooter: { x: 1179, y: 2483 },
  girl: { x: 1043, y: 2431 },
  // Chapter 1
  keychain: { x: 1106, y: 2530 },
  milk: { x: 835, y: 1795 },
  cheese: { x: 970, y: 2061 },
  // Chapter 3
  penguin: { x: 1140, y: 1185 },
  key: { x: 1250, y: 2560 },
  gift: { x: 250, y: 1140 },
} satisfies Record<string, Pt>

/** Sumber cahaya hangat untuk overlay malam. r = radius. */
export const lights: (Pt & { r: number; strength?: number })[] = [
  { x: 176, y: 944, r: 150 },
  { x: 401, y: 1106, r: 160 },
  { x: 56, y: 1534, r: 160 },
  { x: 797, y: 1570, r: 170 },
  { x: 1137, y: 2129, r: 170 },
  { x: 882, y: 1002, r: 300, strength: 0.7 }, // tugu globe
  { x: 882, y: 1237, r: 230, strength: 0.6 }, // kolam air mancur
]

/** Lampu gantung plaza (elips titik-titik). */
export const stringLights = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2
  return { x: 887 + Math.cos(a) * 407, y: 1158 + Math.sin(a) * 130 }
})

export const fountainCenter: Pt = { x: 882, y: 1237 }
