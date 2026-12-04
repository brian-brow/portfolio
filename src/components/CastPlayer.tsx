import { useEffect, useLayoutEffect, useRef } from 'react'
import type { WTerm } from '@wterm/dom'
import { prefersReducedMotion, termColors, type Theme } from '../theme'

const HOLD_MS = 2500 // the finished screen stays up this long before the recording restarts
const HIDE_CURSOR = '\x1b[?25l'
const CLEAR = '\x1b[2J\x1b[3J\x1b[H'

type Cast = { cols: number; rows: number; events: [number, string][] }

// asciicast v2: a JSON header line, then one [seconds, "o", text] line per chunk of output.
async function loadCast(src: string): Promise<Cast> {
  const [head, ...lines] = (await (await fetch(src)).text()).trim().split('\n').map((l) => JSON.parse(l))
  return {
    cols: head.width, rows: head.height,
    events: lines.filter((e) => e[1] === 'o').map((e) => [e[0] * 1000, e[2]]),
  }
}

// Replays a terminal recording in a wterm sized to it, looping while it's on screen. The
// terminal and recording load the first time it comes near the viewport; it stops when it
// leaves (including when its page is hidden) and starts over when it comes back.
export function CastPlayer({ src, label, theme }: { src: string; label: string; theme: Theme }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const term = useRef<WTerm | null>(null)
  const themeRef = useRef(theme)
  themeRef.current = theme

  // Same commit as the theme swap's snapshot, like the terminal tab.
  useLayoutEffect(() => { term.current?.setThemeColors(termColors(theme)) }, [theme])

  useEffect(() => {
    const el = hostRef.current!
    let dead = false, visible = false, timer = 0
    let cast: Cast | null = null, loading: Promise<void> | null = null

    const stop = () => clearTimeout(timer)
    const play = () => {
      const t = term.current
      if (!t || !cast || !visible) return
      stop()
      t.write(CLEAR + HIDE_CURSOR)
      if (prefersReducedMotion()) { t.write(cast.events.map((e) => e[1]).join('')); return }
      const { events } = cast
      const start = performance.now()
      let i = 0
      const step = () => {
        const now = performance.now() - start
        let out = ''
        while (i < events.length && events[i][0] <= now) out += events[i++][1]
        if (out) t.write(out)
        timer = i < events.length ? window.setTimeout(step, events[i][0] - now) : window.setTimeout(play, HOLD_MS)
      }
      step()
    }

    const load = async () => {
      const [{ WTerm }, c] = await Promise.all([import('@wterm/dom'), loadCast(src), import('@wterm/dom/src/terminal.css')])
      if (dead) return
      const t = new WTerm(el, { cols: c.cols, rows: c.rows, autoResize: false, cursorBlink: false, scrollbackLines: 0 })
      t.setThemeColors(termColors(themeRef.current))
      await t.init()
      if (dead) { t.destroy(); return }
      term.current = t
      cast = c
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (!visible) { stop(); return }
      loading ??= load()
      void loading.then(play)
    }, { rootMargin: '200px' })
    io.observe(el)

    return () => {
      dead = true
      stop()
      io.disconnect()
      term.current?.destroy()
      term.current = null
    }
  }, [src])

  return (
    <div className="cast" role="img" aria-label={label} style={{ background: theme.zone }}>
      {/* inert: it only plays, so it must never take focus or keystrokes from the page */}
      <div ref={hostRef} aria-hidden="true" inert />
    </div>
  )
}
