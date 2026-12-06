import { Chevron, Node } from './diagram-primitives'

/**
 * Before/after pipeline for the client-side translation post. The short accent
 * row against the long grey one is the point. Ids use a `tpd-` prefix.
 */

type Step = { title: string; sub: string; mono?: boolean }

const BEFORE: Step[] = [
  { title: 'Strip', sub: 'URLs, code, headers' },
  { title: 'Split', sub: 'paragraph → sentence' },
  { title: 'Detect', sub: 'eld, every sentence' },
  { title: 'Pick model', sub: '14 pairs or mul-en' },
  { title: 'Translate', sub: '2 beams, no repeats' },
  { title: 'Clean up', sub: 'strip fake markdown' },
]

const AFTER: Step[] = [
  { title: 'Gate', sub: 'franc-min · 127 KB', mono: true },
  { title: 'LLM', sub: 'whole message, in context' },
  { title: 'Cache', sub: '24h · 3 in flight', mono: true },
]

const X0 = 10
// Vertical middle of a default-height node, where the connecting arrows run.
const NODE_MID = 27

export function TranslationPipelineDiagram() {
  return (
    <figure className="diagram-figure not-prose my-10">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 900 262"
          role="img"
          aria-labelledby="tpd-title tpd-desc"
          className="block h-auto w-full min-w-[640px]"
        >
          <title id="tpd-title">Translation pipeline before and after moving to the cloud</title>
          <desc id="tpd-desc">
            The on-device worker ran six steps: strip URLs and code, split into sentences, detect
            each sentence's language, pick one of 14 models, translate, and clean up the output. The
            cloud version runs three: a small language gate, the LLM, and a 24-hour cache. The
            cleanup pull request added 510 lines and removed 2,283.
          </desc>

          <defs>
            <Chevron id="tpd-chev" />
            <Chevron id="tpd-chev-accent" accent />
          </defs>

          <text x={X0} y={26} className="nd-eyebrow">
            Before · on-device worker
          </text>
          <text x={X0} y={42} className="nd-mono nd-faint">
            ~600 lines + a language detection module
          </text>
          <NodeRow steps={BEFORE} y={58} w={124} gap={27} />

          <line x1={0} y1={140} x2={900} y2={140} className="nd-divider" />

          <text x={X0} y={168} className="nd-eyebrow">
            After · cloud
          </text>
          <text x={X0} y={184} className="nd-mono nd-faint">
            one cached query
          </text>
          <NodeRow steps={AFTER} y={200} w={150} gap={52} accent />

          <text x={890} y={226} textAnchor="end" className="nd-stat">
            <tspan className="nd-muted">+510 / </tspan>
            <tspan className="nd-accent-text">−2,283</tspan>
          </text>
          <text x={890} y={244} textAnchor="end" className="nd-small nd-muted">
            lines in the cleanup PR
          </text>
        </svg>
      </div>
      <figcaption className="mt-3 text-center font-reading text-blog-muted text-sm">
        On-device, every kind of messy input needed its own step. In the cloud, the model handles it
        and three steps remain.
      </figcaption>
    </figure>
  )
}

/** A left-to-right chain of nodes joined by arrows. */
function NodeRow({
  steps,
  y,
  w,
  gap,
  accent = false,
}: {
  steps: Step[]
  y: number
  w: number
  gap: number
  accent?: boolean
}) {
  return (
    <g>
      {steps.map((step, i) => {
        const x = X0 + i * (w + gap)
        const isLast = i === steps.length - 1
        return (
          <g key={step.title}>
            {!isLast && (
              <line
                x1={x + w + 3}
                y1={y + NODE_MID}
                x2={x + w + gap - 3}
                y2={y + NODE_MID}
                className={accent ? 'nd-line nd-accent' : 'nd-line'}
                markerEnd={accent ? 'url(#tpd-chev-accent)' : 'url(#tpd-chev)'}
              />
            )}
            <Node
              x={x}
              y={y}
              w={w}
              title={step.title}
              sub={step.sub}
              mono={step.mono}
              accent={accent}
            />
          </g>
        )
      })}
    </g>
  )
}
