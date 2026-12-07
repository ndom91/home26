import { arrow, DiagramFigure, Node, NumberedLabel, Ring } from './diagram-primitives'

const ID = 'tvd'

/**
 * Packet-path map for the Thread/Matter cross-VLAN post. Grey is the normal
 * path; the accent marks the five pieces the post adds.
 */

// Column edges in viewBox units. Dashed dividers sit on the inner edges.
const COLUMNS = [
  { x: 0, label: 'AP VLAN', sub: '…:dd01::/64' },
  { x: 140, label: 'Between VLANs', sub: '' },
  { x: 350, label: 'NAS VLAN', sub: '…:dd02::/64' },
  { x: 525, label: 'Thread mesh', sub: 'fd01::/64' },
]

// Forward and return traffic run as two parallel lines through the row.
const FWD_Y = 132
const RET_Y = 150

export function ThreadVlanDiagram() {
  return (
    <DiagramFigure
      id={ID}
      viewBox="0 0 680 330"
      title="Matter commissioning path across two VLANs"
      description="A phone on the AP VLAN reaches a Matter device on the Thread mesh through OPNsense and the Home Assistant border router on the NAS VLAN. Five additions make it work: an mDNS reflector, a static route, a router advertisement, a forward firewall rule, and a return firewall rule whose source is the mesh prefix."
      caption="The highlighted parts are the five pieces you add. Missing any one fails silently at a different step."
    >
      {/* Column headers and VLAN boundaries */}
      {COLUMNS.map((col, i) => {
        // The first column starts at the edge; the rest sit just past their divider.
        const textX = i === 0 ? col.x : col.x + 10
        return (
          <g key={col.label}>
            {i > 0 && <line x1={col.x} y1={18} x2={col.x} y2={322} className="nd-divider" />}
            <text x={textX} y={26} className="nd-eyebrow">
              {col.label}
            </text>
            {col.sub && (
              <text x={textX} y={42} className="nd-mono nd-faint">
                {col.sub}
              </text>
            )}
          </g>
        )
      })}

      {/* A small slice of the mesh hanging off the target device */}
      <g className="nd-mesh-link">
        <line x1="606" y1="168" x2="594" y2="214" />
        <line x1="635" y1="168" x2="648" y2="222" />
        <line x1="594" y1="214" x2="648" y2="222" />
        <line x1="594" y1="214" x2="579" y2="270" />
        <line x1="594" y1="214" x2="624" y2="290" />
        <line x1="648" y1="222" x2="624" y2="290" />
        <line x1="648" y1="222" x2="670" y2="272" />
        <line x1="579" y1="270" x2="624" y2="290" />
        <line x1="624" y1="290" x2="670" y2="272" />
      </g>
      <g className="nd-mesh-node">
        <circle cx="594" cy="214" r="3.5" />
        <circle cx="648" cy="222" r="3.5" />
        <circle cx="579" cy="270" r="3.5" />
        <circle cx="624" cy="290" r="3.5" />
        <circle cx="670" cy="272" r="3.5" />
      </g>

      {/* ③ Router advertisement teaches the phone a route to the mesh */}
      <path
        d="M 176 114 C 164 64, 72 64, 60 110"
        className="nd-line nd-accent nd-dashed"
        markerEnd={arrow(ID, true)}
      />
      <NumberedLabel n={3} x={78} y={64} text="RA: route fd01::/64" />

      {/* Forward path: phone → device */}
      <g className="nd-line">
        <line x1="110" y1={FWD_Y} x2="158" y2={FWD_Y} markerEnd={arrow(ID)} />
        <line x1="290" y1={FWD_Y} x2="393" y2={FWD_Y} markerEnd={arrow(ID)} />
        <line x1="510" y1={FWD_Y} x2="573" y2={FWD_Y} markerEnd={arrow(ID)} />
      </g>
      {/* Return path: device → phone */}
      <g className="nd-line">
        <line x1="575" y1={RET_Y} x2="512" y2={RET_Y} markerEnd={arrow(ID)} />
        <line x1="395" y1={RET_Y} x2="292" y2={RET_Y} markerEnd={arrow(ID)} />
        <line x1="160" y1={RET_Y} x2="112" y2={RET_Y} markerEnd={arrow(ID)} />
      </g>
      <text x="348" y={FWD_Y - 8} textAnchor="middle" className="nd-mono nd-muted nd-halo">
        dst fd01::
      </text>
      <text x="356" y={RET_Y + 17} textAnchor="middle" className="nd-mono nd-muted nd-halo">
        src fd01::
      </text>

      {/* ④ Forward rule on the AP interface */}
      <rect x="145" y={FWD_Y - 8} width="4" height="16" rx="2" className="nd-gate" />
      <line x1="147" y1={FWD_Y + 9} x2="147" y2="190" className="nd-leader" />
      <NumberedLabel n={4} x={128} y={206} text="pass AP → fd01::/64" />

      {/* ⑤ Return rule on the NAS interface: replies carry the mesh source */}
      <rect x="303" y={RET_Y - 8} width="4" height="16" rx="2" className="nd-gate" />
      <line x1="305" y1={RET_Y + 9} x2="305" y2="190" className="nd-leader" />
      <NumberedLabel n={5} x={293} y={206} text="pass src fd01::/64" />
      <text x="306" y="222" className="nd-small nd-muted">
        replies aren’t from the NAS net
      </text>

      {/* ① mDNS, repeated across the boundary by the reflector */}
      <path
        d="M 60 168 V 276 Q 60 288 72 288 H 158"
        className="nd-line nd-dashed"
        markerEnd={arrow(ID)}
      />
      <path
        d="M 290 288 H 440 Q 452 288 452 276 V 170"
        className="nd-line nd-dashed"
        markerEnd={arrow(ID)}
      />
      <text x="106" y="306" textAnchor="middle" className="nd-mono nd-muted nd-halo">
        mDNS ff02::fb
      </text>
      <text x="371" y="306" textAnchor="middle" className="nd-mono nd-muted nd-halo">
        _meshcop._udp
      </text>

      {/* Nodes, drawn last so lines tuck under them */}
      <Node x={10} y={114} w={100} title="Phone" sub="commissioner" />
      <Node x={160} y={114} w={130} title="OPNsense" sub="fd01:: → otbr" mono accentSub />
      <Node x={395} y={114} w={115} title="HAOS · OTBR" sub="border router" />
      <Node x={575} y={114} w={90} title="Device" sub="udp 5540" mono />
      <Node x={160} y={262} w={130} title="Avahi reflector" sub="eth1 · eth2" mono accent />

      <Ring n={2} x={290} y={114} />
      <Ring n={1} x={290} y={262} />
    </DiagramFigure>
  )
}
