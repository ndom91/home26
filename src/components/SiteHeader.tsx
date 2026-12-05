import { useRef } from 'react'
import { LIGHTS_NUM, navItems } from '../lib/nav-items'
import { useThemeToggle } from '../lib/use-theme-toggle'
import { ActiveNavLine, hideCellLine, useActiveLine } from './ActiveNavLine'
import { MobileNav } from './MobileNav'
import { NavItemLink } from './NavItemLink'

// Rail cells tighten below 900px so all five fit at 520px without wrapping.
const cellClass =
  'group flex min-h-10 shrink-0 items-center gap-x-3 border-r border-glass-rule px-5 text-blog-description outline-none transition-colors hover:text-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none max-[900px]:gap-x-2 max-[900px]:px-3'
// The per-cell underline is the prerendered fallback for the sliding line (see ActiveNavLine).
const linkCellClass = `${cellClass} aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--nav-active-line,var(--accent))]`
const numberClass = 'font-mono text-xs text-muted group-aria-[current=page]:text-accent'
const labelClass = 'text-[11px] uppercase tracking-[0.16em]'
const valueClass = 'font-mono text-[11px] text-muted'

/** The rail's ruled glass surface, reused by other controls that should read as part of it. */
export const railGlassClass =
  'border border-glass-rule bg-[color-mix(in_oklab,var(--paper)_60%,transparent)] backdrop-blur-[6px]'

/**
 * Desktop and tablet "rail" (>=520px): one ruled row of numbered cells, each
 * number, label, then an optional value. It sits absolutely over the top of the
 * page and scrolls away; heroes pad by --rail-h so their backgrounds run up
 * behind it. Phones get MobileNav.
 *
 * Rendered once in the root shell, not per route, so it stays mounted and the
 * active underline can slide between pages.
 */
export function SiteHeader() {
  const { isLight, toggleTheme } = useThemeToggle()
  const navRef = useRef<HTMLElement>(null)
  const activeLine = useActiveLine(navRef)

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-10 px-6 pt-6 max-[520px]:hidden print:hidden">
        <nav
          ref={navRef}
          aria-label="Primary"
          style={activeLine ? hideCellLine : undefined}
          className={`relative mx-auto flex max-w-7xl border-r-0 ${railGlassClass}`}
        >
          {navItems.map((item) => (
            <NavItemLink key={item.num} item={item} className={linkCellClass}>
              <span className={numberClass}>{item.num}</span>
              <span className={labelClass}>{item.label}</span>
              {item.external ? (
                <span aria-hidden="true" className="text-[11px]">
                  ↗
                </span>
              ) : null}
              {item.count === undefined ? null : (
                <span className={`${valueClass} max-[900px]:hidden`}>{item.count}</span>
              )}
            </NavItemLink>
          ))}
          <div aria-hidden="true" className="min-w-0 flex-1 border-r border-glass-rule" />
          <button
            type="button"
            role="switch"
            aria-label="Lights"
            aria-checked={isLight}
            onClick={toggleTheme}
            // Kept out of the root snapshot so the value swaps live while the page reveals.
            className={`${cellClass} cursor-pointer bg-transparent [view-transition-name:disabled]`}
          >
            <span className={numberClass}>{LIGHTS_NUM}</span>
            {/* Below 900px the label drops, like the counts, but the state stays visible. */}
            <span className={`${labelClass} max-[900px]:hidden`}>Lights</span>
            {/* Driven by data-theme, so the prerendered HTML is right before hydration. */}
            <span aria-hidden="true" className={`${valueClass} uppercase`}>
              <span className="text-ink dark:hidden">On</span>
              <span className="hidden dark:inline">Off</span>
            </span>
          </button>
          {activeLine ? <ActiveNavLine line={activeLine} edge="bottom" /> : null}
        </nav>
      </header>
      <MobileNav isLight={isLight} toggleTheme={toggleTheme} />
    </>
  )
}
