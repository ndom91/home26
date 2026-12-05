import { LIGHTS_NUM, navItems } from '../lib/nav-items'
import { MobileNav } from './MobileNav'
import { NavItemLink } from './NavItemLink'
import { ThemeSwitchTrack, useThemeToggle } from './ThemeSwitch'

// Rail cells tighten below 900px so all five fit at 520px without wrapping.
const cellClass =
  'group flex min-h-10 shrink-0 items-center gap-x-3 border-r border-glass-rule px-5 text-blog-description outline-none transition-colors hover:text-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none max-[900px]:gap-x-2 max-[900px]:px-3'
const linkCellClass = `${cellClass} aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--accent)]`
const numberClass = 'font-mono text-xs text-muted group-aria-[current=page]:text-accent'
const labelClass = 'text-[11px] uppercase tracking-[0.16em]'

/** The rail's ruled glass surface, reused by other controls that should read as part of it. */
export const railGlassClass =
  'border border-glass-rule bg-[color-mix(in_oklab,var(--paper)_60%,transparent)] backdrop-blur-[6px]'

/**
 * Desktop and tablet "rail" (>=520px): one ruled row of numbered cells. It sits
 * absolutely over the top of the page and scrolls away; heroes pad by
 * --rail-h so their backgrounds run up behind it. Phones get MobileNav.
 */
export function SiteHeader() {
  const { isLight, toggleTheme } = useThemeToggle()

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-10 px-6 pt-6 max-[520px]:hidden print:hidden">
        <nav aria-label="Primary" className={`mx-auto flex max-w-7xl border-r-0 ${railGlassClass}`}>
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
                <span className="font-mono text-[11px] text-muted max-[900px]:hidden">
                  {item.count}
                </span>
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
            // Kept out of the root snapshot so the switch moves live while the page reveals.
            className={`${cellClass} cursor-pointer bg-transparent [view-transition-name:disabled]`}
          >
            <span className={numberClass}>{LIGHTS_NUM}</span>
            {/* Driven by data-theme, not state, so prerendered HTML is right before hydration. */}
            <span className={`${labelClass} max-[900px]:hidden`}>
              <span className="dark:hidden">Lights on</span>
              <span className="hidden dark:inline">Lights off</span>
            </span>
            <ThemeSwitchTrack />
          </button>
        </nav>
      </header>
      <MobileNav isLight={isLight} toggleTheme={toggleTheme} />
    </>
  )
}
