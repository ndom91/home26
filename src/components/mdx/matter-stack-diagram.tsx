import { DiagramFigure, Node } from './diagram-primitives'

/**
 * Matter as one API over different networks. Accent marks the IKEA hub's
 * Zigbee layer, which shares Thread's radio but is not Thread.
 */

const LABEL_X = 0
const COLUMN_W = 185
const COLUMNS = [
  { label: 'Thread device', x: 100 },
  { label: 'Wi-Fi device', x: 295 },
  { label: 'IKEA Dirigera', x: 490 },
]
const MATTER_W = COLUMNS[2].x + COLUMN_W - COLUMNS[0].x

const ROWS = [
  { label: 'API', y: 50 },
  { label: 'Network', y: 112 },
  { label: 'Radio', y: 174 },
]

export function MatterStackDiagram() {
  return (
    <DiagramFigure
      id="msd"
      viewBox="0 0 680 262"
      title="Matter is the API, Thread is one network under it"
      description="Matter sits on top as the same API for every device. Under it, a Thread device uses the Thread IPv6 mesh on an 802.15.4 radio, and a Wi-Fi device uses IPv6 over 802.11. The IKEA Dirigera hub also speaks Matter, but its devices use Zigbee, which runs on the same 802.15.4 radio as Thread without being Thread."
      caption="Matter only defines the API. The IKEA hub speaks Matter, but its devices talk Zigbee on the same radio Thread uses."
    >
      {COLUMNS.map((column) => (
        <text key={column.label} x={column.x} y={30} className="nd-eyebrow">
          {column.label}
        </text>
      ))}
      {ROWS.map((row) => (
        <text key={row.label} x={LABEL_X} y={row.y + 31} className="nd-eyebrow">
          {row.label}
        </text>
      ))}

      <Node
        x={COLUMNS[0].x}
        y={ROWS[0].y}
        w={MATTER_W}
        title="Matter"
        sub="the same device types and commands everywhere"
      />

      <Node x={COLUMNS[0].x} y={ROWS[1].y} w={COLUMN_W} title="Thread" sub="IPv6 mesh" />
      <Node x={COLUMNS[1].x} y={ROWS[1].y} w={COLUMN_W} title="Wi-Fi" sub="IPv6" />
      <Node
        x={COLUMNS[2].x}
        y={ROWS[1].y}
        w={COLUMN_W}
        title="Zigbee"
        sub="not Thread, not IP"
        accent
        accentSub
      />

      <Node x={COLUMNS[0].x} y={ROWS[2].y} w={COLUMN_W} title="802.15.4" sub="2.4 GHz" mono />
      <Node x={COLUMNS[1].x} y={ROWS[2].y} w={COLUMN_W} title="802.11" sub="2.4 / 5 GHz" mono />
      <Node x={COLUMNS[2].x} y={ROWS[2].y} w={COLUMN_W} title="802.15.4" sub="2.4 GHz" mono />

      <text
        x={COLUMNS[2].x + COLUMN_W}
        y={ROWS[2].y + 78}
        textAnchor="end"
        className="nd-small nd-accent-text"
      >
        same radio as Thread, different network
      </text>
    </DiagramFigure>
  )
}
