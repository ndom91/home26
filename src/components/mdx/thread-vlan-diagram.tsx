import { Chevron, Node, NumberedLabel, Ring } from './diagram-primitives'

/**
 * Packet-path map for the Thread/Matter cross-VLAN post. Grey is the normal
 * path; the accent marks the five pieces the post adds. Ids use a `tvd-` prefix.
 */

// Column edges in viewBox units. Dashed dividers sit on the inner edges.
const COLUMNS = [
  { x: 0, label: 'AP VLAN', sub: '…:dd01::/64' },
  { x: 210, label: 'Between VLANs', sub: '' },
  { x: 450, label: 'NAS VLAN', sub: '…:dd02::/64' },
  { x: 690, label: 'Thread mesh', sub: 'fd01:7e50:6f0d:1::/64' },
]

// Forward and return traffic run as two parallel lines through the row.
const FWD_Y = 132
const RET_Y = 150

export function ThreadVlanDiagram() {
  return (
    <figure className="diagram-figure not-prose my-10">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 900 330"
          role="img"
          aria-labelledby="tvd-title tvd-desc"
          className="block h-auto w-full min-w-[640px]"
        >
          <title id="tvd-title">Matter commissioning path across two VLANs</title>
          <desc id="tvd-desc">
            A phone on the AP VLAN reaches a Matter device on the Thread mesh through OPNsense and
            the Home Assistant border router on the NAS VLAN. Five additions make it work: an mDNS
            reflector, a static route, a router advertisement, a forward firewall rule, and a return
            firewall rule whose source is the mesh prefix.
          </desc>

          <defs>
            <Chevron id="tvd-chev" />
            <Chevron id="tvd-chev-accent" accent />
          </defs>

          {/* Column headers and VLAN boundaries */}
          {COLUMNS.map((col, i) => {
            // The first column starts at the edge; the rest sit just past their divider.
            const textX = i === 0 ? col.x : col.x + 16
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
            <line x1="778" y1="168" x2="762" y2="214" />
            <line x1="814" y1="168" x2="830" y2="222" />
            <line x1="762" y1="214" x2="830" y2="222" />
            <line x1="762" y1="214" x2="744" y2="270" />
            <line x1="762" y1="214" x2="800" y2="290" />
            <line x1="830" y1="222" x2="800" y2="290" />
            <line x1="830" y1="222" x2="858" y2="272" />
            <line x1="744" y1="270" x2="800" y2="290" />
            <line x1="800" y1="290" x2="858" y2="272" />
          </g>
          <g className="nd-mesh-node">
            <circle cx="762" cy="214" r="3.5" />
            <circle cx="830" cy="222" r="3.5" />
            <circle cx="744" cy="270" r="3.5" />
            <circle cx="800" cy="290" r="3.5" />
            <circle cx="858" cy="272" r="3.5" />
          </g>

          {/* ③ Router advertisement teaches the phone a route to the mesh */}
          <path
            d="M 266 114 C 252 58, 136 58, 122 110"
            className="nd-line nd-accent nd-dashed"
            markerEnd="url(#tvd-chev-accent)"
          />
          <NumberedLabel n={3} x={138} y={60} text="RA: route fd01::/64" />

          {/* Forward path: phone → device */}
          <g className="nd-line">
            <line x1="170" y1={FWD_Y} x2="253" y2={FWD_Y} markerEnd="url(#tvd-chev)" />
            <line x1="405" y1={FWD_Y} x2="503" y2={FWD_Y} markerEnd="url(#tvd-chev)" />
            <line x1="635" y1={FWD_Y} x2="738" y2={FWD_Y} markerEnd="url(#tvd-chev)" />
          </g>
          {/* Return path: device → phone */}
          <g className="nd-line">
            <line x1="740" y1={RET_Y} x2="637" y2={RET_Y} markerEnd="url(#tvd-chev)" />
            <line x1="505" y1={RET_Y} x2="407" y2={RET_Y} markerEnd="url(#tvd-chev)" />
            <line x1="255" y1={RET_Y} x2="172" y2={RET_Y} markerEnd="url(#tvd-chev)" />
          </g>
          <text x="462" y={FWD_Y - 8} textAnchor="middle" className="nd-mono nd-muted nd-halo">
            dst fd01::
          </text>
          <text x="470" y={RET_Y + 17} textAnchor="middle" className="nd-mono nd-muted nd-halo">
            src fd01::
          </text>

          {/* ④ Forward rule on the AP interface */}
          <rect x="236" y={FWD_Y - 8} width="4" height="16" rx="2" className="nd-gate" />
          <line x1="238" y1={FWD_Y + 9} x2="238" y2="190" className="nd-leader" />
          <NumberedLabel n={4} x={186} y={206} text="pass AP → fd01::/64" />

          {/* ⑤ Return rule on the NAS interface: replies carry the mesh source */}
          <rect x="420" y={RET_Y - 8} width="4" height="16" rx="2" className="nd-gate" />
          <line x1="422" y1={RET_Y + 9} x2="422" y2="190" className="nd-leader" />
          <NumberedLabel n={5} x={370} y={206} text="pass src fd01::/64" />
          <text x="382" y="222" className="nd-small nd-muted">
            replies aren’t from the NAS net
          </text>

          {/* ① mDNS, repeated across the boundary by the reflector */}
          <path
            d="M 105 168 V 276 Q 105 288 117 288 H 253"
            className="nd-line nd-dashed"
            markerEnd="url(#tvd-chev)"
          />
          <path
            d="M 405 288 H 558 Q 570 288 570 276 V 170"
            className="nd-line nd-dashed"
            markerEnd="url(#tvd-chev)"
          />
          <text x="180" y="280" textAnchor="middle" className="nd-mono nd-muted nd-halo">
            mDNS ff02::fb
          </text>
          <text x="488" y="280" textAnchor="middle" className="nd-mono nd-muted nd-halo">
            _meshcop._udp
          </text>

          {/* Nodes, drawn last so lines tuck under them */}
          <Node x={40} y={114} w={130} title="Phone" sub="commissioner" />
          <Node x={255} y={114} w={150} title="OPNsense" sub="route fd01:: → otbr" mono accentSub />
          <Node x={505} y={114} w={130} title="HAOS · OTBR" sub="border router" />
          <Node x={740} y={114} w={110} title="Device" sub="udp 5540" mono />
          <Node x={255} y={262} w={150} title="Avahi reflector" sub="eth1 · eth2" mono accent />

          <Ring n={2} x={405} y={114} />
          <Ring n={1} x={405} y={262} />
        </svg>
      </div>
      <figcaption className="mt-3 text-center font-reading text-blog-muted text-sm">
        The highlighted parts are the five pieces you add. Missing any one fails silently at a
        different step.
      </figcaption>
    </figure>
  )
}
