import type { ReactNode } from 'react'

/**
 * Shared building blocks for hand-built SVG explainer figures. Styling lives in
 * the `.diagram-figure` block in `styles.css` (`nd-*` classes).
 */

/**
 * Shell for every explainer figure: scroll wrapper, accessible svg, arrowhead
 * markers, and caption. `id` prefixes every document-global id (title, desc,
 * markers), so it must be unique per figure.
 */
export function DiagramFigure({
  id,
  viewBox,
  title,
  description,
  caption,
  children,
}: {
  id: string
  viewBox: string
  title: string
  description: string
  caption: ReactNode
  children: ReactNode
}) {
  return (
    <figure className="diagram-figure not-prose @container my-10">
      {/* Below the svg's 600px floor the figure scrolls; pad so the scrollbar clears the drawing. */}
      <div className="overflow-x-auto @max-[600px]:pb-4">
        <svg
          viewBox={viewBox}
          role="img"
          aria-labelledby={`${id}-title ${id}-desc`}
          className="block h-auto w-full min-w-[600px]"
        >
          <title id={`${id}-title`}>{title}</title>
          <desc id={`${id}-desc`}>{description}</desc>
          <defs>
            <Chevron id={`${id}-chev`} />
            <Chevron id={`${id}-chev-accent`} accent />
          </defs>
          {children}
        </svg>
      </div>
      <figcaption className="mt-3 text-center font-reading text-blog-muted text-sm">
        {caption}
      </figcaption>
    </figure>
  )
}

/** Marker reference for a line drawn inside `<DiagramFigure id={id}>`. */
export function arrow(id: string, accent = false) {
  return accent ? `url(#${id}-chev-accent)` : `url(#${id}-chev)`
}

/** Joins the truthy class names. */
export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

/** Open chevron arrowhead, emitted by `DiagramFigure`. */
function Chevron({ id, accent = false }: { id: string; accent?: boolean }) {
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="9"
      markerHeight="9"
      markerUnits="userSpaceOnUse"
      orient="auto-start-reverse"
    >
      <path d="M 2 1.5 L 8 5 L 2 8.5" className={accent ? 'nd-chev nd-chev-accent' : 'nd-chev'} />
    </marker>
  )
}

export function Node({
  x,
  y,
  w,
  h = 54,
  title,
  sub,
  mono = false,
  accent = false,
  accentSub = false,
}: {
  x: number
  y: number
  w: number
  /** Taller nodes keep their text at the top, so lines can run across the body. */
  h?: number
  title: string
  sub?: string
  mono?: boolean
  accent?: boolean
  accentSub?: boolean
}) {
  const cx = x + w / 2
  const subClass = `${mono ? 'nd-mono' : 'nd-small'} ${accentSub ? 'nd-accent-text' : 'nd-muted'}`
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={7}
        className={accent ? 'nd-node nd-node-accent' : 'nd-node'}
      />
      <text x={cx} y={y + 24} textAnchor="middle" className="nd-title">
        {title}
      </text>
      {sub && (
        <text x={cx} y={y + 41} textAnchor="middle" className={subClass}>
          {sub}
        </text>
      )}
    </g>
  )
}

/** Small outlined step number that ties a figure element to a numbered step in the prose. */
export function Ring({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={8} className="nd-ring" />
      <text x={x} y={y + 3.5} textAnchor="middle" className="nd-ring-text">
        {n}
      </text>
    </g>
  )
}

/** Accent label prefixed with a step ring. `x` is the ring's center, `y` the text baseline. */
export function NumberedLabel({
  n,
  x,
  y,
  text,
}: {
  n: number
  x: number
  y: number
  text: string
}) {
  return (
    <g>
      <Ring n={n} x={x} y={y - 4} />
      <text x={x + 13} y={y} className="nd-small nd-accent-text nd-halo">
        {text}
      </text>
    </g>
  )
}
