import { useState } from 'react'
import { NAV, type PageId } from '../content'
import { toPath } from '../lib/route'
import { PALETTE_ORDER, PALETTES, type Palette } from '../theme'

interface Props {
  page: PageId
  light: boolean
  palette: Palette
  onPick: (id: PageId) => void
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void
  onPalette: (p: Palette, e: React.MouseEvent<HTMLButtonElement>) => void
}

export function Nav({ page, light, palette, onPick, onToggle, onPalette }: Props) {
  // The orbs open on hover or keyboard focus (CSS); `open` covers touch, where there's no hover.
  const [open, setOpen] = useState(false)
  const link = (id: (typeof NAV)[number]) => {
    const active = id === page || (id === 'writing' && page === 'post')
    return (
      // A real link, so middle-click and "open in new tab" work; a plain click switches in place.
      <a key={id} href={toPath({ page: id, post: 0 })} className={active ? 'navlink active' : 'navlink'} aria-current={active ? 'page' : undefined}
        onClick={(e) => {
          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          onPick(id)
        }}>
        {id}
      </a>
    )
  }

  return (
    <>
      <nav className="nav" aria-label="Sections">
        {NAV.map(link)}
      </nav>
      {/* One orb per palette, split corner to corner: its dark background top-left, its light one
          bottom-right. Tucked behind a chevron left of the sun; they slide out to its left. */}
      <div className={open ? 'picker open' : 'picker'} onMouseLeave={() => setOpen(false)}>
        <div className="palettes" role="group" aria-label="Color palette">
          {PALETTE_ORDER.map((p) => (
            <button key={p} type="button" className="palette" aria-label={`${p} palette`} aria-pressed={p === palette} onClick={(e) => onPalette(p, e)}>
              <span style={{ '--d': PALETTES[p].dark.bg, '--l': PALETTES[p].light.bg } as React.CSSProperties} />
            </button>
          ))}
        </div>
        <button type="button" className="chevron" aria-label="Color palettes" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
      </div>
      <button type="button" className="theme" onClick={onToggle} aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}>
        {light ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        )}
      </button>
    </>
  )
}
