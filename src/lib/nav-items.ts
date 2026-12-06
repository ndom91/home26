import { getProjects } from './projects'

// Primary nav entries for the desktop rail. The mobile thumb bar skips external links.
export type NavItem = {
  num: string
  label: string
  /** Shown after the label in the desktop rail. */
  count?: number
} & ({ to: '/' | '/blog' | '/projects'; external?: false } | { to: string; external: true })

export const navItems: NavItem[] = [
  { num: '01', label: 'Home', to: '/' },
  { num: '02', label: 'Write', to: '/blog', count: __POST_COUNT__ },
  { num: '03', label: 'Build', to: '/projects', count: getProjects().length },
  {
    num: '04',
    label: 'GitHub',
    to: 'https://github.com/ndom91',
    external: true,
  },
]

/** The Lights switch number on the desktop rail. The phone bar numbers its own. */
export const LIGHTS_NUM = '05'
