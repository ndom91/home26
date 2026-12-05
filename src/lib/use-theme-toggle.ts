import type { MouseEvent } from 'react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect'

type Theme = 'light' | 'dark'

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
