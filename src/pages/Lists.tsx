import { CastPlayer } from '../components/CastPlayer'
import { EDUCATION, EXPERIENCE, OPEN_SOURCE, POSTS, PROJECTS, type Entry, type Job } from '../content'
import type { Theme } from '../theme'

// An outbound link: the name plus an up-right arrow, each character its own span so a hover can
// sweep a color across them left to right (see .ripple in styles.css). The arrow is drawn rather
// than the ↗ glyph, which the font sets high; this one sits on the baseline like a letter.
// Screen readers get the plain name.
function OutLink({ href, name }: { href: string; name: string }) {
  const chars = [...name, ' ']
  return (
    <a className="item-title ripple" href={href} target="_blank" rel="noreferrer" aria-label={`${name} (opens in a new tab)`}>
      {chars.map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{c}</span>)}
      <span className="out" aria-hidden="true" style={{ '--i': chars.length } as React.CSSProperties}>
        <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square">
          <path d="M1 9 9 1M3 1h6v6" />
        </svg>
      </span>
    </a>
  )
}

function EntryItem({ e, theme }: { e: Entry; theme: Theme }) {
  const text = (
    <>
      {e.href ? <OutLink href={e.href} name={e.name} /> : <span className="item-title">{e.name}</span>}
      <span className="item-desc">{e.desc}</span>
      <span className="item-meta">{e.meta}</span>
    </>
  )
  const m = e.media
  if (!m) return <li className="item">{text}</li>
  // Text and media side by side; CSS alternates which side the media is on.
  return (
    <li className="demo">
      <div className="item">{text}</div>
      {m.kind === 'image'
        ? <img className="media" src={m.src} alt={m.alt} loading="lazy" />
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
  if (!j.logo) return <li className="item">{text}</li>
  const { src, size, official } = j.logo
  return (
    <li className="logo-item">
      {/* Decorative: the org's name is right beside it. */}
      <span className={official ? 'logo official' : 'logo'} aria-hidden="true" style={{ width: size, height: size, maskImage: `url(${src})` }} />
      <div className="item">{text}</div>
    </li>
  )
}

export function About({ theme }: { theme: Theme }) {
  return (
    <div className="stack about">
      <div className="about-body">
        <h2 className="subheading">projects</h2>
        <ul className="list projects">{PROJECTS.map((e) => <EntryItem key={e.name} e={e} theme={theme} />)}</ul>
        <h2 className="subheading">open source</h2>
        <ul className="list">{OPEN_SOURCE.map((e) => <EntryItem key={e.name} e={e} theme={theme} />)}</ul>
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
