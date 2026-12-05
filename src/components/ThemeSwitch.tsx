import type { MouseEvent } from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

type Theme = 'light' | 'dark'

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// The inline script in __root.tsx always resolves data-theme before paint.
function getCurrentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    finished: Promise<void>
  }
}

/**
 * Theme state plus the toggle. The new theme is revealed as a circle that
 * grows out of whichever button was clicked.
 */
export function useThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light')
  const themeRevealSequence = useRef(0)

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

  return { isLight: theme === 'light', toggleTheme }
}

/**
 * The 26x14 "Lights" switch track. On (light mode) is an ink track with a pink
 * knob on the right; off is an empty track with a faint knob on the left.
 * The knob springs on the same ease as the theme reveal, so both land together.
 *
 * Styled off html[data-theme] rather than React state so the prerendered HTML
 * already shows the right position before hydration.
 */
export function ThemeSwitchTrack() {
  return (
    <span
      aria-hidden="true"
      className="relative block h-[14px] w-[26px] border border-ink bg-ink dark:border-blog-faint dark:bg-transparent"
    >
      <span className="absolute top-[2px] left-[14px] size-2 bg-accent-300 transition-[left] duration-350 ease-spring-toggle motion-reduce:transition-none dark:left-[2px] dark:bg-blog-faint" />
    </span>
  )
}
