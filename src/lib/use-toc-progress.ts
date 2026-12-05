import { type MouseEvent, type RefObject, useEffect, useState } from 'react'
import type { PostHeading } from './post-headings'

// A shared offset keeps the active section and anchor landing position aligned.
// It also clears the 50px mobile reading strip.
export const ACTIVE_OFFSET_PX = 140

type TocProgress = {
  activeId: string | null
  /** 0–100, how far through the article the reader is. */
  progress: number
  /** True once the first heading has scrolled up to the activation line. */
  reachedFirstHeading: boolean
}

/**
 * Tracks the heading the reader is under and their progress through the
 * article. Only listens while `mediaQuery` matches, so the desktop sidebar
 * and the mobile strip can both stay mounted without double work.
 */
export function useTocProgress(
  headings: PostHeading[],
  containerRef: RefObject<HTMLElement | null>,
  mediaQuery: string
): TocProgress {
  const [state, setState] = useState<TocProgress>({
    activeId: null,
    progress: 0,
    reachedFirstHeading: false,
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const visible = window.matchMedia(mediaQuery)
    const observer = new ResizeObserver(() => {
      if (visible.matches) onScroll()
    })
    let frame = 0

    // Scroll fires every frame; only re-render when something visible changed.
    const commit = (next: TocProgress) => {
      setState((prev) =>
        prev.activeId === next.activeId &&
        prev.progress === next.progress &&
        prev.reachedFirstHeading === next.reachedFirstHeading
          ? prev
          : next
      )
    }

    const update = () => {
      frame = 0
      const nodes = headings
        .map((heading) => document.getElementById(heading.id))
        .filter((node): node is HTMLElement => node !== null)

      const article = container.getBoundingClientRect()
      const distance = article.height - window.innerHeight + ACTIVE_OFFSET_PX
      let fraction = 0
      if (article.top <= ACTIVE_OFFSET_PX) {
        fraction =
          distance <= 0 ? 1 : Math.max(0, Math.min(1, (ACTIVE_OFFSET_PX - article.top) / distance))
      }
      const progress = Math.round(fraction * 100)

      if (nodes.length === 0) {
        commit({ activeId: null, progress, reachedFirstHeading: false })
        return
      }

      const isAboveLine = (node: HTMLElement) =>
        node.getBoundingClientRect().top <= ACTIVE_OFFSET_PX + 1
      const reachedFirstHeading = isAboveLine(nodes[0])

      // Treat the final heading as current once the article has been fully read.
      if (article.bottom <= window.innerHeight) {
        commit({ activeId: nodes[nodes.length - 1].id, progress, reachedFirstHeading })
        return
      }

      // Otherwise the current section is the last heading above the offset line.
      let activeId = nodes[0].id
      for (const node of nodes) {
        if (!isAboveLine(node)) break
        activeId = node.id
      }
      commit({ activeId, progress, reachedFirstHeading })
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      observer.disconnect()
    }
    const sync = () => {
      stop()
      if (!visible.matches) return
      update()
      observer.observe(container)
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
    }

    sync()
    visible.addEventListener('change', sync)

    return () => {
      stop()
      visible.removeEventListener('change', sync)
    }
  }, [headings, containerRef, mediaQuery])

  return state
}

/**
 * In-page anchor click: updates the URL, moves focus to the heading and
 * scrolls it to the activation line. Returns false for modified clicks it
 * leaves to the browser.
 */
export function navigateToHeading(event: MouseEvent<HTMLAnchorElement>, id: string): boolean {
  if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) {
    return false
  }
  const target = document.getElementById(id)
  if (!target) return false
  event.preventDefault()
  window.history.pushState(null, '', `#${id}`)
  target.tabIndex = -1
  target.focus({ preventScroll: true })
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - ACTIVE_OFFSET_PX,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
  return true
}
