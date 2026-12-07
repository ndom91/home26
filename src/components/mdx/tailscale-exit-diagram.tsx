import { arrow, DiagramFigure, Node, NumberedLabel, Ring } from './diagram-primitives'

const ID = 'ted'

/**
 * Selective routing through a Tailscale exit node on OPNsense. Accent is the
 * alias hosts' internet-bound path; rings map to the four numbered setup pieces.
 */

const TOP_Y = 50
const BOTTOM_Y = 180
const NODE_H = 54
// Both paths run through the vertical middle of their row.
const TOP_LINE = TOP_Y + NODE_H / 2
const BOTTOM_LINE = BOTTOM_Y + NODE_H / 2

const HOSTS = { x: 0, w: 110 }
const FIREWALL = { x: 160, w: 115 }
const GATEWAYS = { x: 430, w: 110 }
const INTERNET = { x: 600, w: 80 }
// The firewall and the internet span both rows so the two paths can split and rejoin.
const TALL_H = BOTTOM_Y + NODE_H - TOP_Y

const FIREWALL_CX = FIREWALL.x + FIREWALL.w / 2
const GATEWAYS_CX = GATEWAYS.x + GATEWAYS.w / 2
const EDGE_LABEL_X = FIREWALL.x + FIREWALL.w + 15

export function TailscaleExitDiagram() {
  return (
    <DiagramFigure
      id={ID}
      viewBox="0 0 680 266"
      title="Selective routing through a Tailscale exit node"
      description="Hosts in the tailscale_target_hosts alias send traffic to OPNsense. When the destination is not an RFC1918 address, a LAN firewall rule sends it to the tailscale_gw gateway, outbound NAT rewrites the source to the Tailscale interface address, and it leaves through the exit node, so the internet sees the exit node's IP. Every other host keeps the default WAN gateway through the ISP."
      caption="Only internet-bound traffic from the alias hosts takes the Tailscale gateway. Everything else keeps the default route."
    >
      <text x={HOSTS.x} y={26} className="nd-eyebrow">
        LAN hosts
      </text>
      <text x={GATEWAYS.x} y={26} className="nd-eyebrow">
        Gateway
      </text>

      {/* Alias hosts: through the Tailscale gateway and exit node */}
      <Route y={TOP_LINE} accent />
      <NumberedLabel n={2} x={EDGE_LABEL_X} y={TOP_LINE - 11} text="tailscale_gw" />
      <NumberedLabel n={4} x={EDGE_LABEL_X} y={TOP_LINE + 21} text="NAT to TSCL address" />
      <text
        x={GATEWAYS_CX}
        y={TOP_Y + NODE_H + 18}
        textAnchor="middle"
        className="nd-small nd-accent-text"
      >
        seen as the exit node’s IP
      </text>

      {/* Everyone else: the default WAN gateway */}
      <Route y={BOTTOM_LINE} />
      <text
        x={(FIREWALL.x + FIREWALL.w + GATEWAYS.x) / 2}
        y={BOTTOM_LINE - 9}
        textAnchor="middle"
        className="nd-small nd-muted"
      >
        default route
      </text>
      <text
        x={GATEWAYS_CX}
        y={BOTTOM_Y + NODE_H + 18}
        textAnchor="middle"
        className="nd-small nd-muted"
      >
        seen as your ISP’s IP
      </text>

      <Node x={HOSTS.x} y={TOP_Y} w={HOSTS.w} title="Target host" sub="in the alias" />
      <Node x={HOSTS.x} y={BOTTOM_Y} w={HOSTS.w} title="Other host" sub="not in the alias" />
      <Node x={FIREWALL.x} y={TOP_Y} w={FIREWALL.w} h={TALL_H} title="OPNsense" sub="LAN rule" />
      <Node x={GATEWAYS.x} y={TOP_Y} w={GATEWAYS.w} title="Exit node" sub="via Tailscale" accent />
      <Node x={GATEWAYS.x} y={BOTTOM_Y} w={GATEWAYS.w} title="ISP" sub="default WAN" />
      <Node
        x={INTERNET.x}
        y={TOP_Y}
        w={INTERNET.w}
        h={TALL_H}
        title="Internet"
        sub="wtfismyip"
        mono
      />

      {/* ③ The LAN rule's match, drawn inside the firewall between the two paths */}
      <Ring n={3} x={FIREWALL_CX} y={TOP_Y + 82} />
      <text x={FIREWALL_CX} y={TOP_Y + 108} textAnchor="middle" className="nd-small nd-accent-text">
        src in alias and
      </text>
      <text x={FIREWALL_CX} y={TOP_Y + 124} textAnchor="middle" className="nd-small nd-accent-text">
        dst not RFC1918
      </text>

      <Ring n={1} x={HOSTS.x + HOSTS.w} y={TOP_Y} />
    </DiagramFigure>
  )
}

// Each route crosses the three gaps between the four columns.
const HOPS = [
  { from: HOSTS.x + HOSTS.w, to: FIREWALL.x },
  { from: FIREWALL.x + FIREWALL.w, to: GATEWAYS.x },
  { from: GATEWAYS.x + GATEWAYS.w, to: INTERNET.x },
]

/** One host's path from the LAN to the internet, as a row of arrows. */
function Route({ y, accent = false }: { y: number; accent?: boolean }) {
  return (
    <g className={accent ? 'nd-line nd-accent' : 'nd-line'}>
      {HOPS.map((hop) => (
        <line
          key={hop.from}
          x1={hop.from}
          y1={y}
          x2={hop.to - 2}
          y2={y}
          markerEnd={arrow(ID, accent)}
        />
      ))}
    </g>
  )
}
