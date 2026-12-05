import { MoonStars } from '@phosphor-icons/react/dist/csr/MoonStars'
import { Sun } from '@phosphor-icons/react/dist/csr/Sun'
import { Link } from '@tanstack/react-router'
import type { MouseEvent } from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

const homeBarClass =
  'relative z-10 grid min-h-16 grid-cols-[auto_1fr] items-center text-[0.7rem] uppercase tracking-[0.16em] text-ink max-[820px]:grid-cols-[minmax(0,1fr)_auto] max-[520px]:text-[0.72rem] max-[520px]:tracking-[0.17em]'
const homeBarCellClass = 'px-5 py-4 max-[520px]:px-4 max-[520px]:py-5'
const themeIconClass =
  'absolute top-1/2 left-1/2 size-[0.95rem] -translate-x-1/2 -translate-y-1/2 origin-center transition-[opacity,scale,filter] duration-250 ease-in-out motion-reduce:duration-[1ms]'
const activeLinkProps = { className: 'text-accent', 'aria-current': 'page' } as const
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// The inline script in __root.tsx always resolves data-theme before paint.
function getCurrentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    finished: Promise<void>
  }
}

type SiteHeaderProps = {
  /** Transparent bar with a round icon toggle, for pages that paint art behind the header. */
  overlay?: boolean
}

export function SiteHeader({ overlay = false }: SiteHeaderProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const themeRevealSequence = useRef(0)
  const isDark = theme === 'dark'

  useIsomorphicLayoutEffect(() => {
    setTheme(getCurrentTheme())
  }, [])

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark'
    const meta = document.querySelector('meta[name="color-scheme"]')
    const root = document.documentElement
    const rect = event.currentTarget.getBoundingClientRect()
    const transitionX = rect.left + rect.width / 2
    const transitionY = rect.top + rect.height / 2
    const transitionRadius = Math.ceil(
      Math.hypot(
        Math.max(transitionX, window.innerWidth - transitionX),
        Math.max(transitionY, window.innerHeight - transitionY)
      )
    )

    function updateDocumentTheme() {
      root.dataset.theme = nextTheme
      meta?.setAttribute('content', nextTheme)
      localStorage.setItem('theme', nextTheme)
    }

    const viewTransitionDocument = document as ViewTransitionDocument

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !viewTransitionDocument.startViewTransition
    ) {
      updateDocumentTheme()
      setTheme(nextTheme)
      return
    }

    flushSync(() => setTheme(nextTheme))

    themeRevealSequence.current += 1
    const revealSequence = themeRevealSequence.current

    root.style.setProperty('--theme-transition-x', `${transitionX}px`)
    root.style.setProperty('--theme-transition-y', `${transitionY}px`)
    root.style.setProperty('--theme-transition-radius', `${transitionRadius}px`)

    viewTransitionDocument.startViewTransition(updateDocumentTheme).finished.finally(() => {
      if (themeRevealSequence.current !== revealSequence) {
        return
      }

      root.style.removeProperty('--theme-transition-x')
      root.style.removeProperty('--theme-transition-y')
      root.style.removeProperty('--theme-transition-radius')
    })
  }

  const toggleProps = {
    onClick: toggleTheme,
    'aria-label': `Switch to ${isDark ? 'light' : 'dark'} mode`,
    'aria-pressed': isDark,
  }

  return (
    <header
      className={`${homeBarClass} ${overlay ? 'bg-transparent' : 'border-b border-rule bg-paper'}`}
    >
      <nav
        className={`${homeBarCellClass} flex min-w-0 flex-wrap justify-center gap-x-5 gap-y-2 max-[820px]:justify-start max-[520px]:gap-x-4 [&>a]:relative [&>a]:inline-flex [&>a]:items-center [&>a]:transition-colors [&>a]:before:absolute [&>a]:before:inset-x-[-0.35rem] [&>a]:before:inset-y-[-0.875rem] [&>a]:before:content-[''] [&>a]:hover:text-accent`}
        aria-label="Primary"
      >
        <Link to="/" activeOptions={{ exact: true }} activeProps={activeLinkProps}>
          Home
        </Link>
        <Link to="/blog" activeProps={activeLinkProps}>
          Write
        </Link>
        <Link to="/projects" activeProps={activeLinkProps}>
          Build
        </Link>
        <a href="https://github.com/ndom91" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </nav>
      {overlay ? (
        <button
          className="me-5 relative size-11 cursor-pointer justify-self-end rounded-full border border-rule bg-transparent p-0 text-inherit outline-none transition-[background-color,scale] hover:bg-blog-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.96] [view-transition-name:disabled] motion-reduce:transition-none dark:hover:bg-blog-panel max-[520px]:me-4"
          type="button"
          {...toggleProps}
        >
          <span className={`${themeIconClass} theme-toggle-sun`} aria-hidden="true">
            <Sun size="100%" />
          </span>
          <span className={`${themeIconClass} theme-toggle-moon`} aria-hidden="true">
            <MoonStars size="100%" />
          </span>
        </button>
      ) : (
        <button
          className="group me-5 inline-grid min-h-10 min-w-10 cursor-pointer place-items-center justify-self-end rounded-full border-0 bg-transparent p-0 text-inherit outline-none transition-transform active:scale-[0.96] [view-transition-name:disabled] motion-reduce:transition-none max-[520px]:me-4"
          type="button"
          {...toggleProps}
        >
          <span
            className="relative grid h-[1.88rem] w-[calc(1.82rem*2-0.4rem)] grid-cols-2 items-center rounded-full border border-rule bg-[linear-gradient(90deg,rgb(var(--globe-accent)/0.14),transparent_54%),var(--paper)] p-[0.2rem] transition-[border-color,background] duration-[260ms] ease-in-out group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-accent motion-reduce:duration-[1ms]"
            aria-hidden="true"
          >
            <span className="theme-toggle-thumb relative grid aspect-square w-full place-items-center rounded-full bg-ink text-paper transition-[background,color,translate] duration-[540ms] ease-spring-toggle motion-reduce:duration-[1ms]">
              <span className={`${themeIconClass} theme-toggle-sun`}>
                <Sun size="100%" />
              </span>
              <span className={`${themeIconClass} theme-toggle-moon`}>
                <MoonStars size="100%" />
              </span>
            </span>
          </span>
        </button>
      )}
    </header>
  )
}
