import { useRef } from 'react'
import { CastPlayer } from '../components/CastPlayer'
import { EDUCATION, EXPERIENCE, OPEN_SOURCE, POSTS, PROJECTS, type Entry, type Job, type Logo, type PageId } from '../content'
import { toPath } from '../lib/route'
import type { Theme } from '../theme'

// An outbound link: the name plus an up-right arrow, each character its own span so a hover can
// sweep a color across them left to right (see .ripple in styles.css). The arrow is drawn rather
// than the ↗ glyph, which the font sets high; this one sits on the baseline like a letter.
// Screen readers get the plain name.
const rippleChars = (s: string) => [...s].map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{c}</span>)

function OutLink({ href, name }: { href: string; name: string }) {
  return (
    <a className="item-title ripple" href={href} target="_blank" rel="noreferrer" aria-label={`${name} (opens in a new tab)`}>
      {rippleChars(name + ' ')}
      <span className="out" aria-hidden="true" style={{ '--i': [...name].length + 1 } as React.CSSProperties}>
        <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square">
          <path d="M1 9 9 1M3 1h6v6" />
        </svg>
      </span>
    </a>
  )
}

// A thumbnail that opens full size in a modal; any click closes it.
function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <dialog ref={ref} className="zoomed" onClick={() => ref.current?.close()}>
        <img src={src} alt={alt} loading="lazy" />
      </dialog>
      <button type="button" className="zoom" aria-label={`Enlarge: ${alt}`} onClick={() => ref.current?.showModal()}>
        <img className="media" src={src} alt="" loading="lazy" />
      </button>
    </>
  )
}

// The description, with e.link's word as an in-site link: a real href for middle-click, a plain click switches in place.
function Desc({ e, onPick }: { e: Entry; onPick: (id: PageId) => void }) {
  if (!e.link) return <span className="item-desc">{e.desc}</span>
  const { text, page } = e.link
  const at = e.desc.indexOf(text)
  return (
    <span className="item-desc">
      {e.desc.slice(0, at)}
      <a className="ripple light" href={toPath({ page, post: 0 })} aria-label={text}
        onClick={(ev) => {
          if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
          ev.preventDefault()
          onPick(page)
        }}>
        {rippleChars(text)}
      </a>
      {e.desc.slice(at + text.length)}
    </span>
  )
}

function EntryItem({ e, theme, onPick }: { e: Entry; theme: Theme; onPick: (id: PageId) => void }) {
  const text = (
    <>
      {e.href ? <OutLink href={e.href} name={e.name} /> : <span className="item-title">{e.name}</span>}
      <Desc e={e} onPick={onPick} />
      <span className="item-meta">{e.meta}</span>
    </>
  )
  const m = e.media
  if (!m) return e.logo ? <LogoItem logo={e.logo}>{text}</LogoItem> : <li className="item">{text}</li>
  // Text and media side by side; CSS alternates which side the media is on.
  return (
    <li className="demo">
      <div className="item">{text}</div>
      {m.kind === 'image'
        ? <ZoomImage src={m.src} alt={m.alt} />
        : <CastPlayer src={m.src} label={m.label} theme={theme} />}
    </li>
  )
}

function JobItem({ j }: { j: Job }) {
  const text = (
    <>
      <span className="item-title">{j.org}</span>
      {j.roles.map((r) => <span key={r} className="item-meta">{r}</span>)}
      {j.note && <span className="item-desc">{j.note}</span>}
    </>
  )
  return j.logo ? <LogoItem logo={j.logo}>{text}</LogoItem> : <li className="item">{text}</li>
}

// An entry or job with its logo to the left.
function LogoItem({ logo: { src, size }, children }: { logo: Logo; children: React.ReactNode }) {
  return (
    <li className="logo-item">
      {/* Decorative: the name is right beside it. */}
      <span className="logo" aria-hidden="true" style={{ width: size, height: size, maskImage: `url(${src})` }} />
      <div className="item">{children}</div>
    </li>
  )
}

export function Portfolio({ theme, onPick }: { theme: Theme; onPick: (id: PageId) => void }) {
  return (
    <div className="stack portfolio">
      <div className="portfolio-body">
        <h2 className="subheading">projects</h2>
        <ul className="list projects">{PROJECTS.map((e) => <EntryItem key={e.name} e={e} theme={theme} onPick={onPick} />)}</ul>
        <h2 className="subheading">open source</h2>
        <ul className="list">{OPEN_SOURCE.map((e) => <EntryItem key={e.name} e={e} theme={theme} onPick={onPick} />)}</ul>
        <h2 className="subheading">experience</h2>
        <ul className="list">{EXPERIENCE.map((j) => <JobItem key={j.org} j={j} />)}</ul>
        <h2 className="subheading">education</h2>
        <ul className="list">{EDUCATION.map((j) => <JobItem key={j.org} j={j} />)}</ul>
      </div>
    </div>
  )
}

export function Writing({ onOpen }: { onOpen: (i: number) => void }) {
  return (
    <div className="stack">
      <h1 className="heading">writing</h1>
      <div className="fade-scroll">
        <ul className="list">
          {POSTS.map((p, i) => (
            <li key={p.slug} className="item">
              <span className="item-meta">{p.date}</span>
              <button type="button" className="item-title postlink" onClick={() => onOpen(i)}>{p.title}</button>
              <span className="item-desc">{p.summary}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function Post({ index, onBack }: { index: number; onBack: () => void }) {
  const p = POSTS[index] ?? POSTS[0]
  return (
    <div className="stack post">
      <button type="button" className="navlink back" onClick={onBack}>← writing</button>
      <span className="item-meta">{p.date}</span>
      <h1 className="heading">{p.title}</h1>
      <div className="fade-scroll post-body">
        {p.body.map((t, i) => <p key={i}>{t}</p>)}
      </div>
    </div>
  )
}
