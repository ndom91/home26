import { useRef } from 'react'
import { LIGHTS_NUM, navItems } from '../lib/nav-items'
import type { useThemeToggle } from '../lib/use-theme-toggle'
import { ActiveNavLine, hideCellLine, useActiveLine } from './ActiveNavLine'
import { NavItemLink } from './NavItemLink'

/** Add to each page wrapper so the last content clears the fixed bar on phones. */
export const mobileNavClearance = 'max-[520px]:pb-[calc(4rem+env(safe-area-inset-bottom))]'

const cellClass =
  'group flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] uppercase tracking-[0.1em] text-blog-description outline-none transition-colors duration-150 active:bg-blog-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none'
const linkCellClass = `${cellClass} border-r border-rule aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_2px_0_var(--nav-active-line,var(--accent))]`
const numberClass = 'font-mono text-[11px] text-muted group-aria-[current=page]:text-accent'

type MobileNavProps = ReturnType<typeof useThemeToggle>

/**
 * Bottom "thumb bar" for phones (<520px). Rendered before <main> so screen
 * readers meet the landmark early, even though it is fixed to the bottom.
 */
export function MobileNav({ isLight, toggleTheme }: MobileNavProps) {
  const navRef = useRef<HTMLElement>(null)
  const activeLine = useActiveLine(navRef)

  return (
    <nav
      ref={navRef}
      aria-label="Primary"
      style={activeLine ? hideCellLine : undefined}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)] supports-[backdrop-filter:blur(0)]:bg-[color-mix(in_oklab,var(--paper)_92%,transparent)] supports-[backdrop-filter:blur(0)]:backdrop-blur-[8px] min-[520px]:hidden print:hidden"
    >
      {navItems.map((item) => (
        <NavItemLink key={item.num} item={item} className={linkCellClass}>
          <span className={numberClass}>{item.num}</span>
          <span>
            {item.shortLabel ?? item.label}
            {item.external ? <span aria-hidden="true"> ↗</span> : null}
          </span>
        </NavItemLink>
      ))}
      <button
        type="button"
        role="switch"
        aria-label="Lights"
        aria-checked={isLight}
        onClick={toggleTheme}
        // Kept out of the root snapshot so the value swaps live while the page reveals.
        className={`${cellClass} cursor-pointer border-0 bg-transparent p-0 [view-transition-name:disabled]`}
      >
        <span className={numberClass}>{LIGHTS_NUM}</span>
        {/* "Lights Off" can't fit a 64px cell; Day / Night reads as the state on its own.
          Driven by data-theme, so the prerendered HTML is right before hydration. */}
        <span>
          <span className="dark:hidden">Day</span>
          <span className="hidden dark:inline">Night</span>
        </span>
      </button>
      {activeLine ? <ActiveNavLine line={activeLine} edge="top" /> : null}
    </nav>
  )
}
