import type { Line } from '../data/config'

export interface SceneHooks {
  /** Tampilkan dialog; `onDone` dipanggil setelah baris terakhir ditutup. */
  say(lines: Line[], onDone?: () => void): void
  setQuest(text: string): void
  /** Scene selesai -> lanjut ke chapter berikutnya. */
  finish(): void
}

export interface Scene {
  update(dt: number): void
  /** ctx sudah diskalakan devicePixelRatio; vw/vh dalam CSS px. */
  render(g: CanvasRenderingContext2D, vw: number, vh: number): void
  interact(): void
  dispose?(): void
}
