import { useEffect, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { type PageId } from './content'
import { PALETTES, type Mode, type Palette } from './theme'
import { themeSwap } from './lib/themeSwap'
import { parse, title, toPath, type Route } from './lib/route'
import { Nav } from './components/Nav'
import { Skull } from './components/Skull'
import { SandZone } from './components/SandZone'
import { TerminalZone } from './components/TerminalZone'
import { Home } from './pages/Home'
import { Portfolio, Post, Writing } from './pages/Lists'

export default function App() {
  const [palette, setPalette] = useState<Palette>('sage')
  const [mode, setMode] = useState<Mode>('dark')
  const [route, setRoute] = useState<Route>(() => parse(location.pathname) ?? { page: 'home', post: 0 })
  const { page, post: postIdx } = route
  const theme = PALETTES[palette][mode]

  // The URL follows the route: a new history entry per navigation, and Back/Forward set the route
  // from the URL. An unknown path is swapped for its fallback (home) without adding an entry.
  const go = (next: Route) => {
    const path = toPath(next)
    if (path !== location.pathname) history.pushState(null, '', path)
    setRoute(next)
    scrollTo(0, 0)
  }
  useEffect(() => {
    history.scrollRestoration = 'manual' // pages share one document, so the browser's saved offsets don't fit
    if (toPath(route) !== location.pathname) history.replaceState(null, '', toPath(route))
    const onPop = () => { setRoute(parse(location.pathname) ?? { page: 'home', post: 0 }); scrollTo(0, 0) }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => { document.title = title(route) }, [route])
  // The page behind .site, which shows when the page is pulled past its ends (overscroll bounce),
  // and the browser chrome's tint on mobile. Layout effect: same commit as the theme swap's snapshot.
  useLayoutEffect(() => {
    document.documentElement.style.background = theme.bg
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg)
  }, [theme.bg])

  // Only these pages show the skull; the rest hide it and center their content instead.
  const skulless = (id: PageId) => !(['home', 'writing', 'post'] as PageId[]).includes(id)

  const pick = (id: PageId) => {
    if (id === page) return
    go({ page: id, post: 0 })
  }

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Mode = mode === 'dark' ? 'light' : 'dark'
    themeSwap(e.currentTarget.getBoundingClientRect(), async () => flushSync(() => setMode(next)))
  }
  const pickPalette = (p: Palette, e: React.MouseEvent<HTMLButtonElement>) => {
    if (p === palette) return
    themeSwap(e.currentTarget.getBoundingClientRect(), async () => flushSync(() => setPalette(p)))
  }

  // Every page stays mounted (so the terminal session and sand survive a tab switch); only the current one shows.
  const pageProps = (id: PageId) => ({
    'aria-hidden': id !== page,
    style: { visibility: id === page ? 'visible' : 'hidden' } as React.CSSProperties,
  })

  return (
    <div
      className={skulless(page) ? 'site no-skull' : 'site'}
      style={{ '--bg': theme.bg, '--text': theme.text, '--name': theme.name, '--muted': theme.muted, '--mono': theme.mono, '--accent': theme.accent } as React.CSSProperties}
    >
      <Nav page={page} light={mode === 'light'} palette={palette} onPick={pick} onToggle={toggleTheme} onPalette={pickPalette} />
      <main className="text-side">
        <div className="pages">
          <div className="page" {...pageProps('home')}><Home /></div>
          <div className="page" {...pageProps('portfolio')}><Portfolio theme={theme} onPick={pick} /></div>
          <div className="page" {...pageProps('writing')}>
            <Writing onOpen={(i) => go({ page: 'post', post: i })} />
          </div>
          <div className="page" {...pageProps('post')}><Post index={postIdx} onBack={() => go({ page: 'writing', post: 0 })} /></div>
        </div>
        <div className="zone-page" {...pageProps('sandbox')}>
          <SandZone theme={theme} active={page === 'sandbox'} />
        </div>
        <div className="zone-page" {...pageProps('terminal')}>
          <TerminalZone theme={theme} active={page === 'terminal'} onNavigate={pick} />
        </div>
      </main>
      <Skull theme={theme} />
    </div>
  )
}
