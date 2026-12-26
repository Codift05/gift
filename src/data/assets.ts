/**
 * Mapping aset. Angka frame dihasilkan oleh `npm run assets`
 * (scripts/process_assets.py) — salin ulang ke sini jika berubah.
 *
 * Semua file di public/assets/ sudah transparan. Jika kamu menaruh sprite
 * baru yang masih berlatar putih, set `whiteBg: true` agar latar putih
 * dibersihkan saat runtime (lihat src/game/loader.ts).
 */

export type SheetDef = {
  src: string
  frameW: number
  frameH: number
  cols: number
  rows: number
  whiteBg?: boolean
}

export type ImageDef = { src: string; width: number; height: number }

export const sheets = {
  boy: { src: 'assets/player-boy.png', frameW: 70, frameH: 141, cols: 4, rows: 4 },
  girl: { src: 'assets/player-girl.png', frameW: 74, frameH: 138, cols: 4, rows: 4 },
  scooter: { src: 'assets/scooter-cuddle.png', frameW: 231, frameH: 290, cols: 3, rows: 1 },
  items: { src: 'assets/items-sheet.png', frameW: 128, frameH: 128, cols: 7, rows: 1 },
} satisfies Record<string, SheetDef>

export const images = {
  beachWalk: { src: 'assets/bg-malalayang-beach-walk.jpg', width: 1512, height: 2688 },
  sunset: { src: 'assets/bg-malalayang-sunset.jpg', width: 1512, height: 806 },
  parkedScooter: { src: 'assets/parked-scooter.png', width: 260, height: 239 },
} satisfies Record<string, ImageDef>

/** Baris pada sprite sheet karakter 4×4. */
export const DIR_ROW = { down: 0, up: 1, left: 2, right: 3 } as const
export type Dir = keyof typeof DIR_ROW

/** Indeks ikon pada items-sheet (urutan kiri → kanan). */
export const ITEM = {
  penguin: 0,
  keychain: 1,
  milk: 2,
  cheese: 3,
  key: 4,
  gift: 5,
  cake: 6,
} as const
export type ItemId = keyof typeof ITEM

/** CSS background-position untuk menampilkan satu ikon item di DOM. */
export function itemSpriteStyle(id: ItemId, size: number) {
  const s = sheets.items
  const scale = size / s.frameW
  return {
    width: size,
    height: size,
    backgroundImage: `url(${s.src})`,
    backgroundSize: `${s.frameW * s.cols * scale}px ${s.frameH * scale}px`,
    backgroundPosition: `-${ITEM[id] * s.frameW * scale}px 0px`,
    backgroundRepeat: 'no-repeat',
    imageRendering: 'pixelated' as const,
    display: 'inline-block',
    flexShrink: 0,
  }
}
