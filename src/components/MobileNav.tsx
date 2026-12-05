import { Link } from '@tanstack/react-router'
import { navItems } from '../lib/nav-items'
import { ThemeSwitchTrack, type useThemeToggle } from './ThemeSwitch'

/** Add to each page wrapper so the last content clears the fixed bar on phones. */
export const mobileNavClearance = 'max-[520px]:pb-[calc(4rem+env(safe-area-inset-bottom))]'

const cellClass =
  'group flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] uppercase tracking-[0.1em] text-blog-description outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent'
const linkCellClass = `${cellClass} border-r border-rule aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_2px_0_var(--accent)]`
const numberClass = 'font-mono text-[11px] text-muted group-aria-[current=page]:text-accent'
const activeProps = { 'aria-current': 'page' } as const

type MobileNavProps = ReturnType<typeof useThemeToggle>

/**
 * Bottom "thumb bar" for phones (<=520px). Rendered before <main> so screen
 * readers meet the landmark early, even though it is fixed to the bottom.
 */
export function MobileNav({ isLight, toggleTheme }: MobileNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)] supports-[backdrop-filter:blur(0)]:bg-[color-mix(in_oklab,var(--paper)_92%,transparent)] supports-[backdrop-filter:blur(0)]:backdrop-blur-[8px] min-[521px]:hidden print:hidden"
    >
      {navItems.map((item) =>
        item.external ? (
          <a
            key={item.num}
            href={item.to}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.label} (opens in a new tab)`}
            className={linkCellClass}
          >
            <span className={numberClass}>{item.num}</span>
            <span>
              {item.shortLabel ?? item.label} <span aria-hidden="true">↗</span>
            </span>
          </a>
        ) : (
          <Link
            key={item.num}
            to={item.to}
            activeOptions={{ exact: item.to === '/' }}
            activeProps={activeProps}
            className={linkCellClass}
          >
            <span className={numberClass}>{item.num}</span>
            <span>{item.shortLabel ?? item.label}</span>
          </Link>
        )
      )}
      <button
        type="button"
        role="switch"
        aria-label="Lights"
        aria-checked={isLight}
        onClick={toggleTheme}
        // Kept out of the root snapshot so the switch moves live while the page reveals.
        className={`${cellClass} cursor-pointer border-0 bg-transparent p-0 [view-transition-name:disabled]`}
      >
        <span className={numberClass}>05</span>
        <ThemeSwitchTrack />
      </button>
    </nav>
  )
}
