import type { HostCommand } from 'unkernel/web'
import { EDUCATION, EMAIL, EXPERIENCE, NAV, OPEN_SOURCE, PROJECTS, SOCIALS, type Entry, type Job, type PageId } from '../content'

// Programs in the guest backed by functions here (unkernel's `commands`), rendering the same
// content as the pages. Colors are palette indices, so they follow the theme's `ansi`.
const sgr = (code: string) => (s: string) => `\x1b[${code}m${s}\x1b[0m`
const bold = sgr('1'), dim = sgr('2'), green = sgr('32'), blue = sgr('34')

const MAX_WIDTH = 72

// Word-wraps to width; `first` prefixes the first line and the rest get the same width in spaces.
function wrap(text: string, width: number, first = '  '): string {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    if (line && first.length + line.length + 1 + word.length > width) { lines.push(line); line = word }
    else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  const rest = ' '.repeat(first.length)
  return lines.map((l, i) => (i ? rest : first) + l).join('\n')
}

const entry = (e: Entry, w: number) =>
  [bold(green(e.name)), ...(e.href ? [`  ${blue(e.href)}`] : []), wrap(e.desc, w), `  ${dim(e.meta)}`].join('\n')

const job = (j: Job, w: number) =>
  [bold(green(j.org)), ...j.roles.map((r) => `  ${dim(r)}`), ...(j.note ? [wrap(j.note, w)] : [])].join('\n')

const section = (title: string, body: string) => `${bold(title)}\n\n${body}\n`

export const COMMANDS = ['about', 'projects', 'experience', 'contact', 'open'] as const

export const HINT = `\r\x1b[K${dim('try:')} ${[...COMMANDS, 'snake', 'fastfetch'].map((c) => bold(c)).join(dim(', '))}\r\n`

export function siteCommands(navigate: (page: PageId) => void): Record<string, HostCommand> {
  const width = (cols: number) => Math.min(cols || 80, MAX_WIDTH)
  return {
    about: ({ cols }) =>
      `${bold('Brian Brown')} ${dim('· software engineer')}\n\n` +
      `${wrap("This is a real Linux kernel compiled to WebAssembly, running an Alpine userland in your tab. Nothing here talks to a server: there's no network, and it's gone when you close the page.", width(cols), '')}\n\n` +
      `${dim('commands:')} ${COMMANDS.join(', ')}\n`,

    projects: ({ cols }) =>
      section('projects', PROJECTS.map((p) => entry(p, width(cols))).join('\n\n')) + '\n' +
      section('open source', OPEN_SOURCE.map((p) => entry(p, width(cols))).join('\n\n')),

    experience: ({ cols }) =>
      section('experience', EXPERIENCE.map((j) => job(j, width(cols))).join('\n\n')) + '\n' +
      section('education', EDUCATION.map((j) => job(j, width(cols))).join('\n\n')),

    contact: () => {
      const rows: [string, string][] = [['email', EMAIL], ...Object.entries(SOCIALS)]
      return rows.map(([k, v]) => `${dim(k.padEnd(9))}${blue(v)}`).join('\n') + '\n'
    },

    // Switches the site's tab. A throw becomes stderr and exit status 1.
    open: ({ args }) => {
      const page = NAV.find((p) => p === args[0])
      if (!page) throw new Error(`usage: open <${NAV.join('|')}>`)
      navigate(page)
    },
  }
}
