/** Arah gerak gabungan dari keyboard + joystick virtual. */

const keys = new Set<string>()
const stick = { x: 0, y: 0 }

export const input = {
  get x() {
    const k = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0)
    return k || stick.x
  },
  get y() {
    const k = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0)
    return k || stick.y
  },
  setStick(x: number, y: number) {
    stick.x = x
    stick.y = y
  },
  clear() {
    keys.clear()
    stick.x = stick.y = 0
  },
}

const MOVE = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'])

/** Pasang listener keyboard. `onAction` dipanggil untuk Space / Enter. */
export function bindKeyboard(onAction: () => void) {
  const down = (e: KeyboardEvent) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (MOVE.has(k)) {
      keys.add(k)
      e.preventDefault()
    }
    if ((k === ' ' || k === 'Enter') && !e.repeat) {
      const t = e.target as HTMLElement
      if (t.tagName === 'BUTTON' || t.tagName === 'INPUT') return
      e.preventDefault()
      onAction()
    }
  }
  const up = (e: KeyboardEvent) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)
  const blur = () => keys.clear()
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', blur)
  }
}
