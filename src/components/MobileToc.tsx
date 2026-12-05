import { CaretDown } from '@phosphor-icons/react/dist/csr/CaretDown'
import { type MouseEvent, type RefObject, useEffect, useRef, useState } from 'react'
import { formatReadTime } from '../lib/blog'
import type { PostHeading } from '../lib/post-headings'
import { navigateToHeading, useTocProgress } from '../lib/use-toc-progress'

const PANEL_ID = 'mobile-toc'
const monoClass = 'font-mono text-[11px] tabular-nums'

function pad(index: number) {
  return String(index).padStart(2, '0')
}

// Read sections fade back, the current one is full ink, the rest sit in between.
function rowTitleClass(isCurrent: boolean, isRead: boolean) {
  if (isCurrent) return 'text-ink'
  if (isRead) return 'text-muted'
  return 'text-blog-description'
}

type MobileTocProps = {
  headings: PostHeading[]
  containerRef: RefObject<HTMLElement | null>
  readTimeSeconds: number
}

/**
 * Sticky reading strip for narrow screens (<1100px). It slides in once the
 * first heading reaches the activation line and opens into the full outline.
 * Key it by post slug so a route change resets it closed.
 */
export function MobileToc({ headings, containerRef, readTimeSeconds }: MobileTocProps) {
  const { activeId, progress, reachedFirstHeading } = useTocProgress(
    headings,
    containerRef,
    '(width < 1100px)'
  )
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isOpen = open && reachedFirstHeading

  // Close when the strip slides away, so it doesn't reopen on its own later.
  useEffect(() => {
    if (!reachedFirstHeading) setOpen(false)
  }, [reachedFirstHeading])

  // Close on Escape or a tap outside the strip and panel.
  useEffect(() => {
    if (!isOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus({ preventScroll: true })
    }
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])

  if (headings.length === 0) return null

  const activeIndex = Math.max(
    0,
    headings.findIndex((heading) => heading.id === activeId)
  )
  const activeHeading = headings[activeIndex]
  const isDone = progress >= 100
  const minutesLeft = Math.round((readTimeSeconds * (1 - progress / 100)) / 60)

  function onRowClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    // navigateToHeading already moved focus to the heading, so leave it there.
    if (navigateToHeading(event, id)) setOpen(false)
  }

  return (
    <div
      ref={rootRef}
      aria-hidden={!reachedFirstHeading}
      inert={!reachedFirstHeading}
      className={`fixed inset-x-0 top-0 z-30 transition-transform duration-250 ease-smooth-out motion-reduce:transition-none ${
        reachedFirstHeading ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="border-b border-rule bg-paper supports-[backdrop-filter:blur(0)]:bg-[color-mix(in_oklab,var(--paper)_94%,transparent)] supports-[backdrop-filter:blur(0)]:backdrop-blur-[8px]">
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls={PANEL_ID}
          aria-label={`Section ${activeIndex + 1} of ${headings.length}: ${activeHeading.text}. ${
            isDone ? 'Finished' : `${progress}% read`
          }`}
          onClick={() => setOpen((value) => !value)}
          className="grid min-h-12 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 border-0 bg-transparent py-0 pr-4 pl-5 text-left text-ink outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        >
          <span className={monoClass}>
            <span className="text-accent">{pad(activeIndex + 1)}</span>
            <span className="text-blog-faint">/{pad(headings.length)}</span>
          </span>
          <span className="truncate font-reading text-[15px]">{activeHeading.text}</span>
          <span className="flex items-center gap-4">
            <span className={`${monoClass} ${isDone ? 'text-accent' : 'text-muted'}`}>
              {isDone ? 'Done' : `${progress}%`}
            </span>
            <span
              aria-hidden="true"
              className={`inline-flex text-accent transition-transform duration-250 ease-smooth-out motion-reduce:transition-none ${
                isOpen ? 'rotate-180' : ''
              }`}
            >
              <CaretDown size={14} />
            </span>
          </span>
        </button>
        {/* scaleX instead of width keeps the per-frame update off layout. */}
        <div aria-hidden="true" className="h-0.5 bg-rule">
          <div
            className="h-full origin-left bg-accent"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>

      <nav
        id={PANEL_ID}
        aria-label="On this page"
        hidden={!isOpen}
        className="toc-panel max-h-[70dvh] overflow-y-auto bg-paper shadow-[0_16px_24px_-16px_rgb(0_0_0/0.35)]"
      >
        <ol className="m-0 list-none p-0">
          {headings.map((heading, index) => {
            const isCurrent = index === activeIndex
            const isRead = index < activeIndex
            return (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  onClick={(event) => onRowClick(event, heading.id)}
                  className={`grid min-h-11 grid-cols-[34px_minmax(0,1fr)_auto] items-center border-b border-rule px-5 py-2 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                    isCurrent ? 'bg-blog-panel' : ''
                  }`}
                >
                  <span className={`${monoClass} ${isCurrent ? 'text-accent' : 'text-muted'}`}>
                    {pad(index + 1)}
                  </span>
                  <span
                    className={`font-reading text-[15px] leading-snug ${rowTitleClass(isCurrent, isRead)}`}
                  >
                    {heading.text}
                  </span>
                  {isRead ? (
                    <span aria-hidden="true" className="ps-3 text-[11px] text-muted">
                      ✓
                    </span>
                  ) : null}
                </a>
              </li>
            )
          })}
        </ol>
        <p
          className={`m-0 flex min-h-11 items-center justify-between gap-4 border-b border-rule px-5 ${monoClass} text-muted`}
        >
          <span>On this page</span>
          <span>
            {formatReadTime(readTimeSeconds)} ·{' '}
            {minutesLeft > 0 ? `about ${minutesLeft}m left` : 'done'}
          </span>
        </p>
      </nav>
    </div>
  )
}
