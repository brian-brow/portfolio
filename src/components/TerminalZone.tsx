import { useEffect, useLayoutEffect, useRef } from 'react'
import type { WTerm } from '@wterm/dom'
import type { BootProgress, KernelHandle } from 'unkernel/web'
import type { PageId } from '../content'
import { HINT, siteCommands } from '../lib/siteCommands'
import { termColors, type Theme } from '../theme'

const MEMORY_MIB = 256 // plenty for a shell, and kind to phones
// Alpine 3.24 from unkernel's release matching our version (checked against its distros.json).
// It's read lazily with range requests, so only the parts a boot touches are downloaded.
const DISTRO = '/distros/alpine.erofs'
// Programs built by guest/build.sh, served from public/guest/ and mounted over Alpine's empty
// /usr/local/bin, which is already on PATH.
const MOUNT_BIN = '/usr/local/bin'
const PROGRAMS = ['snake', 'fastfetch']
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`

// A real Linux kernel (unkernel, compiled to wasm) behind a wterm terminal. Both load the first
// time the tab opens, so nothing on the home page pays for them, and the machine then lives for
// the rest of the visit.
export function TerminalZone({ theme, active, onNavigate }: { theme: Theme; active: boolean; onNavigate: (page: PageId) => void }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const term = useRef<WTerm | null>(null)
  const vm = useRef<KernelHandle | null>(null)
  const started = useRef(false)
  const themeRef = useRef(theme)
  themeRef.current = theme
  const navRef = useRef(onNavigate)
  navRef.current = onNavigate

  // Layout effect: the theme swap snapshots the page right after its flushSync render, so the
  // terminal has to be recolored in that same commit or it would pop after the transition.
  useLayoutEffect(() => { term.current?.setThemeColors(termColors(theme)) }, [theme])

  useEffect(() => {
    if (!active) return
    if (started.current) { term.current?.focus(); return }
    started.current = true
    void boot()
  }, [active])

  useEffect(() => () => {
    void vm.current?.stop()
    term.current?.destroy()
  }, [])

  async function boot() {
    const [{ WTerm }] = await Promise.all([import('@wterm/dom'), import('@wterm/dom/src/terminal.css')])
    const el = hostRef.current
    if (!el) return
    const t = new WTerm(el, {
      cursorBlink: true,
      onData: (d) => vm.current?.write(d),
      onResize: (cols, rows) => vm.current?.resize(cols, rows),
    })
    t.setThemeColors(termColors(themeRef.current))
    await t.init()
    term.current = t
    t.focus()

    t.write(dim('loading kernel…'))
    const uk = await import('unkernel/web')
    const support = await uk.checkSupport()
    if (!support.ok) {
      t.write(`\r\x1b[K${dim("this browser can't run the kernel yet:")}\r\n${support.problems.map((p) => `  ${p}`).join('\r\n')}\r\n`)
      return
    }

    // Until the shell starts, the router keeps kernel boot messages out of the terminal. After
    // that output goes straight through (the router holds partial lines back, which would lag typing).
    let direct = false
    const router = new uk.ConsoleRouter({
      onKernelLine: (line) => console.debug('[kernel]', line),
      onUserOutput: (text) => t.write(text),
    })
    const output = (bytes: Uint8Array) => {
      if (direct) { t.write(bytes); return }
      router.write(bytes)
      if (router.userspace) { t.write(HINT); router.flush(); direct = true }
    }

    try {
      const bin = new uk.MemoryFs()
      await Promise.all(PROGRAMS.map(async (name) => {
        const res = await fetch(`/guest/${name}`)
        if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
        bin.writeFile(name, new Uint8Array(await res.arrayBuffer()), { mode: 0o755 })
      }))
      const machine = await uk.createKernel({
        memoryMiB: MEMORY_MIB,
        distro: DISTRO,
        consoleSize: { cols: t.cols, rows: t.rows },
        onOutput: output,
        onProgress: (p) => t.write(`\r\x1b[K${dim(progressText(p))}`),
        commands: siteCommands((page) => navRef.current(page)),
        mounts: { [MOUNT_BIN]: { fs: bin, readOnly: true } },
      })
      vm.current = machine
      t.write('\r\x1b[K')
      void machine.exited.then((r) => t.write(`\r\n${dim(`[machine stopped: ${r.reason || r.kind}]`)}\r\n`))
    } catch (err) {
      t.write(`\r\x1b[K${dim(`boot failed: ${err instanceof Error ? err.message : String(err)}`)}\r\n`)
    }
  }

  return (
    <div className="term-zone" style={{ background: theme.zone }}>
      <div ref={hostRef} className="term-host" />
    </div>
  )
}

function progressText(p: BootProgress): string {
  switch (p.stage) {
    case 'download': return p.total ? `downloading ${p.what}… ${Math.round((p.loaded / p.total) * 100)}%` : `downloading ${p.what}…`
    case 'compile': case 'compiled': return 'compiling kernel…'
    default: return 'booting…'
  }
}
