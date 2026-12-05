// All of the site's copy lives here.

export type PageId =
  "home" | "portfolio" | "sandbox" | "terminal" | "writing" | "post";
export const NAV: Exclude<PageId, "post">[] = [
  "home",
  "portfolio",
  "sandbox",
  "terminal" /* , 'writing' */,
];

export const EMAIL = "brianbrown.bjb@gmail.com";

export const SOCIALS = {
  x: "https://x.com/BrianBrown78",
  github: "https://github.com/brian-brow",
  linkedin: "https://www.linkedin.com/in/brian-brown-5a7aa2298/",
  youtube: "https://www.youtube.com/@Brian-dm2wy",
};

// Shown beside an entry, from public/: a screenshot or gif, or a terminal recording (asciicast v2,
// made with guest/record.py) replayed in a small terminal.
export type Media =
  | { kind: "image"; src: string; alt: string }
  | { kind: "cast"; src: string; label: string };
// `logo`: a one-color SVG under public/logos, used as a mask (opaque = ink) and drawn in the
// theme's white or black (`mono`).
export interface Logo { src: string; size: number }

// link: a word in desc that switches to another page of the site.
// An entry shows media or a logo, not both.
export interface Entry {
  name: string;
  href?: string;
  desc: string;
  meta: string;
  media?: Media;
  logo?: Logo;
  link?: { text: string; page: PageId };
}

export const PROJECTS: Entry[] = [
  // Placeholder descriptions: to be rewritten by hand.
  {
    name: "bluer-bubbles",
    href: "https://github.com/brian-brow/bluer-bubbles",
    desc: "An iMessage client for any browser. A Rust server on the Mac reads Messages' SQLite database and the contacts, sends through Messages.app, and serves it over Tailscale. Group chats, tapbacks, fuzzy search, and Omarchy theme sync.",
    meta: "Rust · axum · React · SQLite · Tailscale · 2026",
    media: {
      kind: "image",
      src: "/projects/bluer-bubbles.webp",
      alt: "Bluer Bubbles showing a group chat, with the conversation list on the left",
    },
  },
  {
    name: "big-mouse",
    href: "https://github.com/brian-brow/BigMouse",
    desc: "A Hyprland plugin that enlarges the cursor when you shake the mouse, like macOS shake to locate.",
    meta: "C++23 · Hyprland · 2026",
    media: {
      kind: "image",
      src: "/projects/big-mouse.gif",
      alt: "Shaking the mouse over a desktop makes the cursor grow, then shrink back",
    },
  },
  {
    name: "inch",
    href: "https://github.com/brian-brow/rust",
    desc: "A small terminal progress bar for Rust, standard library only.",
    meta: "Rust · 2026",
    media: {
      kind: "cast",
      src: "/projects/inch.cast",
      label:
        "inch's demo example running in a terminal: progress bars fill, log lines stack beneath them, and the last task is cancelled",
    },
  },
  {
    name: "snake-tui",
    href: "https://github.com/brian-brow/snake-tui",
    desc: "Snake in C with raw termios. Playable here: open the terminal tab and type snake.",
    meta: "C · 2026",
    link: { text: "here", page: "terminal" },
    media: {
      kind: "cast",
      src: "/projects/snake-tui.cast",
      label:
        "A game of snake played in a terminal: the snake steers around the board, eating food and growing",
    },
  },
  {
    name: "neural-net",
    href: "https://github.com/brian-brow/neural-net",
    desc: "A neural network in C++ with no ML or math libraries. 97.96% test accuracy on MNIST.",
    meta: "C++ · 2026",
  },
  {
    name: "Archive Vision",
    desc: "Senior design project at UF: an archival document platform with handwritten text recognition and a RAG chatbot.",
    meta: "FastAPI · Celery · Redis · ChromaDB · 2026",
  },
];

export const OPEN_SOURCE: Entry[] = [
  {
    name: "Waybar",
    href: "https://github.com/Alexays/Waybar/pull/5232",
    desc: "Diagnosed and fixed a bug where custom scroll actions silently overrode the user's enable-bar-scroll setting. Patch merged upstream.",
    meta: "merged · +2 -2 · C++ · 2026",
    logo: { src: "/logos/waybar.svg", size: 96 },
  },
  {
    name: "Daycare",
    href: "https://github.com/ASLaskin/Daycare/pull/3",
    desc: "Built the session coordinator for an app where one agent runs a team of others: a Bun service that keeps every Claude and Codex session alive across restarts and gives the master agent tools to start and steer its workers.",
    meta: "merged · TypeScript · 2026",
    logo: { src: "/logos/daycare.svg", size: 96 },
  },
];

export interface Job {
  org: string;
  roles: string[];
  note?: string;
  logo?: Logo;
}

// Kept short on purpose: shown on the projects page under the projects.
export const EXPERIENCE: Job[] = [
  {
    org: "Loxahatchee River District",
    logo: { src: "/logos/osprey.svg", size: 96 },
    roles: [
      "Software Engineer · Jun 2026 – present",
      "IT Intern · May 2025 – Jun 2026",
    ],
    note: "Internal tools, data pipelines, and a new billing system for a wastewater utility.",
  },
  {
    org: "Kratos Defense & Security Solutions",
    logo: { src: "/logos/kratos.svg", size: 96 },
    roles: ["Digital Engineering Intern · May – Aug 2023"],
    note: "Turbojet engine performance modeling in C++.",
  },
];

export const EDUCATION: Job[] = [
  {
    org: "University of Florida",
    roles: ["B.S. Computer Science · May 2026"],
    // UF's brand rules: the logo can't be altered, only shown in approved colors (white and black are).
    logo: { src: "/logos/uf.svg", size: 96 },
  },
];

export interface Post {
  slug: string;
  date: string;
  title: string;
  summary: string;
  body: string[];
}

// Newest first. body is a list of paragraphs.
export const POSTS: Post[] = [
  {
    slug: "new-website",
    date: "Sep 30, 2026",
    title: "New website",
    summary: "Websites are fun..",
    body: ["Websites are fun. I think this skeleton is quite beautiful."],
  },
];

// What the skull says when clicked, one at random.
export const SKULL_LINES = [
  "hello",
  "I run Arch btw",
  "please stop clicking me...",
  "bone-jour!",
  "bone voyage!",
  "will you marrow me?",
  "you're dead to me",
  "I'm bone to be wild!",
  "nothing gets under my skin",
  "the wind? goes right through me",
  "I'd laugh, but no funny bone",
  "can't play church music, no organs",
  "who won the beauty contest? no body",
  "favorite instrument? the trom-bone",
  "favorite band? bone jovi",
  "least favorite room? the living room",
  "I can feel rain in my bones",
  "sherlock bones, at your service",
  "I always wanted tibia star",
  "couldn't rob a bank. no guts",
];
