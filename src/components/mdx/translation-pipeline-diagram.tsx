import { arrow, DiagramFigure, Node } from './diagram-primitives'

const ID = 'tpd'

/**
 * Before/after pipeline for the client-side translation post. The short accent
 * row against the long grey one is the point.
 */

type Step = { title: string; sub: string; mono?: boolean }

const BEFORE: Step[] = [
  { title: 'Strip', sub: 'URLs, code' },
  { title: 'Split', sub: 'into sentences' },
  { title: 'Detect', sub: 'eld per sentence' },
  { title: 'Pick model', sub: '14 pairs + mul-en' },
  { title: 'Translate', sub: 'beam search' },
  { title: 'Clean up', sub: 'fake markdown' },
]

const AFTER: Step[] = [
  { title: 'Gate', sub: 'franc-min · 127 KB', mono: true },
  { title: 'LLM', sub: 'whole message' },
  { title: 'Cache', sub: '24h · 3 in flight', mono: true },
]

// Every row uses the same three-slot grid, so six steps wrap onto two rows.
const NODE_W = 170
const GAP = 85
const PER_ROW = 3
const NODE_H = 54
// Vertical middle of a node, where the connecting arrows run.
const NODE_MID = NODE_H / 2
const ROW_STEP = 92

function slotX(i: number) {
  return (i % PER_ROW) * (NODE_W + GAP)
}

export function TranslationPipelineDiagram() {
  return (
    <DiagramFigure
      id={ID}
      viewBox="0 0 680 358"
      title="Translation pipeline before and after moving to the cloud"
      description="The on-device worker ran six steps: strip URLs and code, split into sentences, detect each sentence's language, pick one of 14 models, translate, and clean up the output. The cloud version runs three: a small language gate, the LLM, and a 24-hour cache. The cleanup pull request added 510 lines and removed 2,283."
      caption="On-device, every kind of messy input needed its own step. In the cloud, the model handles it and three steps remain."
    >
      <text x={0} y={26} className="nd-eyebrow">
        Before · on-device worker
      </text>
      <text x={0} y={42} className="nd-mono nd-faint">
        ~600 lines + a language detection module
      </text>
      <NodeRow steps={BEFORE} y={58} />

      <line x1={0} y1={228} x2={680} y2={228} className="nd-divider" />

      <text x={0} y={256} className="nd-eyebrow">
        After · cloud
      </text>
      <text x={0} y={272} className="nd-mono nd-faint">
        one cached query
      </text>
      <text x={680} y={262} textAnchor="end" className="nd-stat">
        <tspan className="nd-muted">+510 / </tspan>
        <tspan className="nd-accent-text">−2,283</tspan>
      </text>
      <text x={680} y={280} textAnchor="end" className="nd-small nd-muted">
        lines in the cleanup PR
      </text>
      <NodeRow steps={AFTER} y={296} accent />
    </DiagramFigure>
  )
}

/** A chain of nodes joined by arrows, wrapping to a new row every three steps. */
function NodeRow({ steps, y, accent = false }: { steps: Step[]; y: number; accent?: boolean }) {
  const lineClass = accent ? 'nd-line nd-accent' : 'nd-line'
  const marker = arrow(ID, accent)
  return (
    <g>
      {steps.map((step, i) => {
        const x = slotX(i)
        const rowY = y + Math.floor(i / PER_ROW) * ROW_STEP
        const isLast = i === steps.length - 1
        const endsRow = (i + 1) % PER_ROW === 0
        return (
          <g key={step.title}>
            {!isLast && !endsRow && (
              <line
                x1={x + NODE_W + 3}
                y1={rowY + NODE_MID}
                x2={x + NODE_W + GAP - 3}
                y2={rowY + NODE_MID}
                className={lineClass}
                markerEnd={marker}
              />
            )}
            {!isLast && endsRow && (
              <WrapLine
                fromX={x + NODE_W / 2}
                fromY={rowY + NODE_H}
                toX={NODE_W / 2}
                toY={rowY + ROW_STEP}
                className={lineClass}
                marker={marker}
              />
            )}
            <Node
              x={x}
              y={rowY}
              w={NODE_W}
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

/** Carries the chain from the end of one row back to the start of the next. */
function WrapLine({
  fromX,
  fromY,
  toX,
  toY,
  className,
  marker,
}: {
  fromX: number
  fromY: number
  toX: number
  toY: number
  className: string
  marker: string
}) {
  const midY = (fromY + toY) / 2
  return (
    <path
      d={`M ${fromX} ${fromY + 2} V ${midY - 8} Q ${fromX} ${midY} ${fromX - 8} ${midY} H ${toX + 8} Q ${toX} ${midY} ${toX} ${midY + 8} V ${toY - 2}`}
      className={className}
      markerEnd={marker}
    />
  )
}
