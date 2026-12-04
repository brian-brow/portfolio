import { NAV, POSTS, type PageId } from '../content'

// URLs for the tabs. The site is still one app with every page mounted; the path only records
// which one is showing, so links, reloads and Back/Forward land in the right place.
//   /              home
//   /portfolio     portfolio (likewise sandbox, terminal)
//   /writing       the post list, and /writing/<slug> one post, once writing is in NAV
export interface Route { page: PageId; post: number }

const HOME: Route = { page: 'home', post: 0 }
const writingOn = () => (NAV as PageId[]).includes('writing')

// Unknown or unpublished paths give null; the caller sends those home.
export function parse(pathname: string): Route | null {
  const [first = '', second, ...rest] = pathname.split('/').filter(Boolean)
  if (!first) return HOME
  if (first === 'writing' && writingOn() && !rest.length) {
    if (!second) return { page: 'writing', post: 0 }
    const post = POSTS.findIndex((p) => p.slug === second)
    return post < 0 ? null : { page: 'post', post }
  }
  const page = NAV.find((p) => p === first && p !== 'writing')
  return page && !second ? { page, post: 0 } : null
}

export function toPath({ page, post }: Route): string {
  if (page === 'home') return '/'
  if (page === 'post') return `/writing/${POSTS[post].slug}`
  return `/${page}`
}

export function title({ page, post }: Route): string {
  if (page === 'home') return 'Brian Brown'
  return `${page === 'post' ? POSTS[post].title : page} · Brian Brown`
}
