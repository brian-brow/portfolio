// A palette is a family of colors with a dark and a light theme; the orbs pick the palette and
// the sun/moon toggle picks the mode.
export type Mode = 'dark' | 'light'
export type Palette = 'sage' | 'navy' | 'ink'
export const PALETTE_ORDER: Palette[] = ['sage', 'navy', 'ink']

export interface Theme {
  bg: string
  zone: string // slightly darker background for the sandbox and terminal zones
  text: string
  name: string // headings, your name, active links
  muted: string
  skull: string
  accent: string // the color a link's hover ripple passes through
  mono: string // white or black, for logos whose brand rules allow only those
  embers: [string, string, string] // bright -> fading
  // Terminal colors 0-7 (black, red, green, yellow, blue, magenta, cyan, white), then their
  // bright versions 8-15. Desaturated and pulled toward each palette's own tint, so `ls` and
  // prompts keep their meaning without breaking the palette.
  ansi: string[]
}

// Sage and navy: light mode is the dark theme with its two key colors (background and skull)
// swapped. On those mid-tone light backgrounds even black only reaches ~4.8:1, so light-mode
// terminal colors stay as dark as their hue allows and "bright" means a lighter tint.
// Ink is pure contrast: near-black and white, and the reverse.
export const PALETTES: Record<Palette, Record<Mode, Theme>> = {
  sage: {
    dark: {
      bg: '#161a13', zone: '#0f120d', text: '#c3cbbb', name: '#dfe6d6', muted: '#8f9988',
      skull: '#7e8b72', accent: '#9fb585', mono: '#ffffff', embers: ['#dfe6d6', '#c3cbbb', '#7e8b72'],
      ansi: [
        '#3a4232', '#c4876f', '#9fb585', '#cdbb84', '#8ea7b0', '#b394a6', '#8cb5a6', '#c3cbbb',
        '#5c6752', '#d9a08a', '#b7cc9e', '#e0d09d', '#a9c0c8', '#c9adbd', '#a6cbbd', '#dfe6d6',
      ],
    },
    light: {
      bg: '#7e8b72', zone: '#728066', text: '#161a13', name: '#161a13', muted: '#161a13',
      skull: '#161a13', accent: '#dfe6d6', mono: '#000000', embers: ['#161a13', '#3a4232', '#5c6752'],
      ansi: [
        '#161a13', '#3f140c', '#142c09', '#2c2605', '#0d2236', '#301128', '#082b27', '#161a13',
        '#3a4232', '#4f1a10', '#1b3a0c', '#3a3207', '#122c45', '#3d1735', '#0b3833', '#0b0d09',
      ],
    },
  },
  navy: {
    dark: {
      bg: '#0f1626', zone: '#0a0f1b', text: '#c2cbdb', name: '#e1e7f2', muted: '#8792a8',
      skull: '#7286a8', accent: '#9fb8e0', mono: '#ffffff', embers: ['#e1e7f2', '#c2cbdb', '#7286a8'],
      ansi: [
        '#273049', '#c98a7e', '#8fb59a', '#cdbb84', '#8ea7cc', '#b394c0', '#8cb5bd', '#c2cbdb',
        '#4a5674', '#dca296', '#a8ccb2', '#e0d09d', '#a9c0e0', '#c9addb', '#a6cbd2', '#e1e7f2',
      ],
    },
    light: {
      bg: '#7286a8', zone: '#667a9c', text: '#0f1626', name: '#0f1626', muted: '#0f1626',
      skull: '#0f1626', accent: '#e1e7f2', mono: '#000000', embers: ['#0f1626', '#273049', '#4a5674'],
      ansi: [
        '#0f1626', '#3f140c', '#0f2c16', '#2c2605', '#0b1f40', '#2a1138', '#08282e', '#0f1626',
        '#273049', '#4f1a10', '#14391d', '#3a3207', '#10295a', '#36174a', '#0b353d', '#070b14',
      ],
    },
  },
  ink: {
    dark: {
      bg: '#0a0a0a', zone: '#000000', text: '#e6e6e6', name: '#ffffff', muted: '#9a9a9a',
      skull: '#f2f2f2', accent: '#7a7a7a', mono: '#ffffff', embers: ['#ffffff', '#bdbdbd', '#7a7a7a'],
      ansi: [
        '#303030', '#d08a80', '#a8c49a', '#d8c890', '#94a8c8', '#c09ab8', '#98c0c0', '#d8d8d8',
        '#5a5a5a', '#e0a296', '#bcd8ae', '#e8d8a4', '#acc0de', '#d4b0cc', '#b0d4d4', '#ffffff',
      ],
    },
    light: {
      bg: '#fafafa', zone: '#efefef', text: '#111111', name: '#000000', muted: '#555555',
      skull: '#0a0a0a', accent: '#8a8a8a', mono: '#000000', embers: ['#000000', '#444444', '#888888'],
      ansi: [
        '#000000', '#8a1f10', '#2a5a1a', '#6a5200', '#1a3f7a', '#6a2266', '#155a5a', '#333333',
        '#444444', '#a52a18', '#357022', '#806400', '#22509a', '#822a7e', '#1b7070', '#000000',
      ],
    },
  },
}

// A theme as wterm's colors (0xRRGGBB numbers).
const rgb = (hex: string) => parseInt(hex.slice(1), 16)
export const termColors = (t: Theme) => ({
  foreground: rgb(t.text), background: rgb(t.zone), cursor: rgb(t.name), palette: t.ansi.map(rgb),
})

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
