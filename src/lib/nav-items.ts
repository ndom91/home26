import { getProjects } from './projects'

// Primary nav entries, shared by the desktop rail and the mobile thumb bar.
export type NavItem = {
  num: string
  label: string
  /** Tighter label for the 5-column mobile bar. */
  shortLabel?: string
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
    shortLabel: 'Git',
    to: 'https://github.com/ndom91',
    external: true,
  },
]

/** The Lights switch is the fifth and last numbered cell in both navs. */
export const LIGHTS_NUM = '05'
