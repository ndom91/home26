// Primary nav entries, shared by the desktop header and the mobile thumb bar.
export type NavItem = {
  num: string
  label: string
  /** Tighter label for the 5-column mobile bar. */
  shortLabel?: string
} & ({ to: '/' | '/blog' | '/projects'; external?: false } | { to: string; external: true })

export const navItems: NavItem[] = [
  { num: '01', label: 'Home', to: '/' },
  { num: '02', label: 'Write', to: '/blog' },
  { num: '03', label: 'Build', to: '/projects' },
  {
    num: '04',
    label: 'GitHub',
    shortLabel: 'Git',
    to: 'https://github.com/ndom91',
    external: true,
  },
]
