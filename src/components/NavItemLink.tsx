import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { NavItem } from '../lib/nav-items'

const activeProps = { 'aria-current': 'page' } as const

type NavItemLinkProps = {
  item: NavItem
  className: string
  children: ReactNode
}

/**
 * One primary nav entry, shared by the desktop rail and the mobile thumb bar.
 * Internal routes get aria-current="page" when active; external links open in
 * a new tab and say so to screen readers.
 */
export function NavItemLink({ item, className, children }: NavItemLinkProps) {
  if (item.external) {
    return (
      <a
        href={item.to}
        target="_blank"
        rel="noreferrer"
        aria-label={`${item.label} (opens in a new tab)`}
        className={className}
      >
        {children}
      </a>
    )
  }

  return (
    <Link
      to={item.to}
      // includeSearch: false, or a landing URL like /?utm_source=x leaves Home inactive.
      activeOptions={{ exact: item.to === '/', includeSearch: false }}
      activeProps={activeProps}
      className={className}
    >
      {children}
    </Link>
  )
}
