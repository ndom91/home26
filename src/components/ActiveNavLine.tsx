import { useRouterState } from '@tanstack/react-router'
import { type CSSProperties, type RefObject, useState } from 'react'
import { useIsomorphicLayoutEffect } from '../lib/use-isomorphic-layout-effect'

type ActiveLine = { x: number; width: number }

/**
 * Set on a nav once its sliding line is measured. Cells draw their own
 * underline with var(--nav-active-line, var(--accent)) as the prerendered
 * fallback; this hides it so only the sliding line shows.
 */
export const hideCellLine = { '--nav-active-line': 'transparent' } as CSSProperties

/**
 * Measures the nav's aria-current cell so one line can glide between cells on
 * navigation. Re-measures when any cell resizes: breakpoints narrow them, fonts
 * swap in, and a nav hidden at this width measures as zero until it shows.
 * Returns null when no cell is active (the 404 page).
 */
export function useActiveLine(navRef: RefObject<HTMLElement | null>): ActiveLine | null {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const [line, setLine] = useState<ActiveLine | null>(null)

  useIsomorphicLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return

    function measure() {
      const active = nav?.querySelector<HTMLElement>('[aria-current="page"]')
      // clientWidth skips the cell's right rule, matching the fallback underline.
      const next = active ? { x: active.offsetLeft, width: active.clientWidth } : null
      setLine((prev) => (prev?.x === next?.x && prev?.width === next?.width ? prev : next))
    }

    measure()
    const observer = new ResizeObserver(measure)
    // Cells only: observing the line itself would re-measure every frame of its slide.
    for (const cell of nav.querySelectorAll(':scope > a, :scope > button')) observer.observe(cell)
    return () => observer.disconnect()
  }, [navRef, pathname])

  return line
}

/** The sliding accent line. Render it last inside a `relative` nav. */
export function ActiveNavLine({ line, edge }: { line: ActiveLine; edge: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 h-0.5 bg-accent transition-[translate,width] duration-250 ease-smooth-out motion-reduce:transition-none ${
        edge === 'top' ? 'top-0' : 'bottom-0'
      }`}
      style={{ translate: `${line.x}px 0`, width: line.width }}
    />
  )
}
