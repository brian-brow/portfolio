import { useEffect, useRef, useState } from 'react'
import type { Theme } from '../theme'
import { prefersReducedMotion } from '../theme'
import { cancelWipe, ditherWipe, hide } from '../lib/ditherWipe'
import { SKULL_LINES } from '../content'

// The frame is 260x324 (the original dither); the cigarette tip sits at about (208, 190) in it,
// and embers live in its coordinates, so their size doesn't change with the art's resolution.
// The art is the same picture at ART.res times the pixels (skull.png is 1x; extras/skull-hires has the
// denser re-dithers from the painting), so the cover framing is the same either way.
const IMG_W = 260, IMG_H = 324
const TIP = { x: 208, y: 190 }
const ART = { src: '/skull.png', res: 1 } // denser re-dithers: extras/skull-hires (1.5x, 2x)
const ART_W = IMG_W * ART.res, ART_H = IMG_H * ART.res

// Dots: every opaque pixel of the image is a dot; a click sends a ring through them that pushes
// them aside (and the skull says something). Distances are CSS px, converted to image px by the
// current scale.
const WAVE_SPEED = 225 /* px/s */, WAVE_WIDTH = 37, WAVE_PUSH = 20, WAVE_MS = 675
const EASE = 0.12 // per frame, how far a dot moves toward where it's being pushed

const TYPE_MS = 90 // per character, faster for long lines
const HOLD_MS = 1000
const OUT_MS = 300

export function Skull({ theme }: { theme: Theme }) {
  const artRef = useRef<HTMLCanvasElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const speechRef = useRef<HTMLDivElement>(null)
  const themeRef = useRef(theme)
  themeRef.current = theme
  const [said, setSaid] = useState('')
  const timers = useRef<{ type?: number; hold?: number }>({})
  const recolor = useRef<(color: string) => void>(() => {})
  const lastLine = useRef('') // the last line, so a click never repeats it

  // The skull itself, drawn at the image's native size into a canvas that CSS scales up with
  // object-fit: cover (same framing the embers assume). Only animates while something moves.
  useEffect(() => {
    const el = artRef.current!
    const ctx = el.getContext('2d')!
    el.width = ART_W; el.height = ART_H
    const img = ctx.createImageData(ART_W, ART_H)
    const px = new Uint32Array(img.data.buffer)
    let bx = new Int16Array(0), by = bx, dx = new Float32Array(0), dy = dx
    let ink = 0, raf = 0, dead = false
    let waves: { x: number; y: number; t0: number }[] = []

    // The color as a packed pixel, read back through a canvas so byte order never matters.
    const toPixel = (color: string) => {
      const c = document.createElement('canvas').getContext('2d')!
      c.fillStyle = color; c.fillRect(0, 0, 1, 1)
      return new Uint32Array(c.getImageData(0, 0, 1, 1).data.buffer)[0]
    }
    const scale = () => Math.max(el.clientWidth / ART_W, el.clientHeight / ART_H)
    const toImage = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(), sc = scale()
      return { x: (e.clientX - r.left - (r.width - ART_W * sc) / 2) / sc, y: (e.clientY - r.top - (r.height - ART_H * sc) / 2) / sc }
    }

    const frame = (t: number) => {
      raf = 0
      const sc = scale() || 1
      waves = waves.filter((w) => t - w.t0 < WAVE_MS)
      const WW = WAVE_WIDTH / sc, WP = WAVE_PUSH / sc
      let moving = false
      px.fill(0)
      for (let i = 0; i < bx.length; i++) {
        const x = bx[i], y = by[i]
        let tx = 0, ty = 0
        for (const w of waves) {
          const age = t - w.t0, ex = x - w.x, ey = y - w.y, d = Math.hypot(ex, ey)
          const k = 1 - Math.abs(d - (age / 1000) * WAVE_SPEED / sc) / WW // 1 on the ring, 0 at its edges
          if (k > 0 && d > 0) { const f = k * k * WP * (1 - age / WAVE_MS); tx += (ex / d) * f; ty += (ey / d) * f }
        }
        dx[i] += (tx - dx[i]) * EASE
        dy[i] += (ty - dy[i]) * EASE
        if (Math.abs(dx[i]) > 0.05 || Math.abs(dy[i]) > 0.05) moving = true
        const X = Math.round(x + dx[i]), Y = Math.round(y + dy[i])
        if (X >= 0 && X < ART_W && Y >= 0 && Y < ART_H) px[Y * ART_W + X] = ink
      }
      ctx.putImageData(img, 0, 0)
      if (moving || waves.length) raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame) }
    recolor.current = (color) => { ink = toPixel(color); kick() }
    ink = toPixel(themeRef.current.skull)

    const src = new Image()
    src.src = ART.src
    src.decode().then(() => {
      if (dead) return
      const c = document.createElement('canvas').getContext('2d')!
      c.canvas.width = ART_W; c.canvas.height = ART_H
      c.drawImage(src, 0, 0)
      const a = c.getImageData(0, 0, ART_W, ART_H).data
      const xs: number[] = [], ys: number[] = []
      for (let i = 0; i < ART_W * ART_H; i++) if (a[i * 4 + 3] > 127) { xs.push(i % ART_W); ys.push((i / ART_W) | 0) }
      bx = Int16Array.from(xs); by = Int16Array.from(ys)
      dx = new Float32Array(xs.length); dy = new Float32Array(xs.length)
      kick()
    })

    const down = (e: PointerEvent) => {
      const lines = SKULL_LINES.filter((l) => l !== lastLine.current)
      say(lastLine.current = lines[Math.floor(Math.random() * lines.length)])
      if (prefersReducedMotion()) return
      waves.push({ ...toImage(e), t0: performance.now() }); kick()
    }
    el.addEventListener('pointerdown', down)
    return () => {
      dead = true; cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', down)
    }
  }, [])

  useEffect(() => { recolor.current(theme.skull) }, [theme.skull])

  // Embers: every few seconds, 1–5 dither-sized pixels drift up and right off the tip and fade.
  useEffect(() => {
    if (prefersReducedMotion()) return
    type Ember = { x: number; y: number; vx: number; vy: number; age: number; life: number }
    let embers: Ember[] = []
    let spawnT = 0, raf = 0, last = 0
    const schedule = () => {
      spawnT = window.setTimeout(() => {
        const n = 1 + Math.floor(Math.random() * 5)
        for (let i = 0; i < n; i++) embers.push({
          x: TIP.x + Math.random() * 3, y: TIP.y + Math.random() * 3,
          vx: 0.04 + Math.random() * 0.08, vy: -(0.08 + Math.random() * 0.1), age: 0, life: 40 + Math.random() * 40,
        })
        schedule()
      }, 2500 + Math.random() * 6000)
    }
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (t - last < 50) return
      last = t
      const el = canvasRef.current
      if (!el) return
      const W = el.clientWidth, H = el.clientHeight
      if (!W || !H) { embers = []; return } // hidden (display: none): don't let embers pile up
      const dpr = devicePixelRatio || 1
      if (el.width !== Math.round(W * dpr) || el.height !== Math.round(H * dpr)) { el.width = Math.round(W * dpr); el.height = Math.round(H * dpr) }
      const ctx = el.getContext('2d')!
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const sc = Math.max(W / IMG_W, H / IMG_H), ox = (W - IMG_W * sc) / 2, oy = (H - IMG_H * sc) / 2
      const C = themeRef.current.embers
      embers = embers.filter((e) => {
        e.age++
        e.x += e.vx + (Math.random() - 0.5) * 0.06
        e.y += e.vy
        if (e.age > e.life) return false
        const k = e.age / e.life
        if (k > 0.75 && Math.random() < 0.4) return true // flicker
        ctx.fillStyle = C[k < 0.3 ? 0 : k < 0.6 ? 1 : 2]
        ctx.fillRect(Math.round(ox + Math.floor(e.x) * sc), Math.round(oy + Math.floor(e.y) * sc), Math.ceil(sc), Math.ceil(sc))
        return true
      })
    }
    schedule()
    raf = requestAnimationFrame(draw)
    return () => { clearTimeout(spawnT); cancelAnimationFrame(raf) }
  }, [])

  // Speech: types out a character at a time (Jump King style), holds, then dithers away from the left.
  function say(text: string) {
    const el = speechRef.current
    if (!el) return
    clearInterval(timers.current.type)
    clearTimeout(timers.current.hold)
    cancelWipe(el)
    hide(el) // stay clipped until the first character lands
    setSaid('')
    const out = () => ditherWipe(el, { out: true, ms: OUT_MS, done: () => setSaid('') })
    if (prefersReducedMotion()) {
      setSaid(text); el.style.clipPath = ''
      timers.current.hold = window.setTimeout(() => { hide(el); setSaid('') }, HOLD_MS + 40 * text.length)
      return
    }
    let n = 0
    timers.current.type = window.setInterval(() => {
      n++
      setSaid(text.slice(0, n))
      if (n === 1) requestAnimationFrame(() => { el.style.clipPath = '' })
      if (n >= text.length) {
        clearInterval(timers.current.type)
        timers.current.hold = window.setTimeout(out, HOLD_MS + 40 * text.length)
      }
    }, Math.max(35, Math.min(TYPE_MS, 1500 / text.length)))
  }

  useEffect(() => () => { clearInterval(timers.current.type); clearTimeout(timers.current.hold) }, [])

  return (
    <div className="skull">
      <canvas className="skull-art" ref={artRef} role="img" aria-label="Dithered Vincent van Gogh painting, Head of a Skeleton with a Burning Cigarette" />
      <canvas className="embers" ref={canvasRef} aria-hidden="true" />
      <div className="speech" ref={speechRef} aria-hidden="true" style={{ clipPath: "path('M0 0')" }}>
        <div style={{ color: theme.name }}>{said}</div>
      </div>
    </div>
  )
}
