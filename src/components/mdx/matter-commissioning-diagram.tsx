import type { ReactNode } from 'react'
import { arrow, cx, DiagramFigure, Node } from './diagram-primitives'

const ID = 'mcd'

/**
 * Commissioning a Matter-over-Thread device from the Home Assistant app.
 * Accent marks the two mDNS discovery steps, where multicast problems stall it.
 */

const LANE_GAP = 250
const PHONE_X = 90
const DEVICE_X = PHONE_X + LANE_GAP
const HA_X = DEVICE_X + LANE_GAP
const LIFELINE_BOTTOM = 400

export function MatterCommissioningDiagram() {
  return (
    <DiagramFigure
      id={ID}
      viewBox="0 28 680 392"
      title="Commissioning a Matter over Thread device"
      description="The phone scans the device's MT: QR code and pairs with it over Bluetooth Low Energy. It finds the Home Assistant border router through the _meshcop._udp mDNS service, then sends the device the Thread network credentials over BLE. The device joins the Thread mesh and advertises itself as _matter._udp, which is how Home Assistant finds it and adds it to the Matter integration."
      caption="Both discovery steps run over mDNS. If multicast doesn’t cross your network, commissioning stalls there."
    >
      {[PHONE_X, DEVICE_X, HA_X].map((x) => (
        <line key={x} x1={x} y1={94} x2={x} y2={LIFELINE_BOTTOM} className="nd-lifeline" />
      ))}

      <Message y={136} from={PHONE_X} to={DEVICE_X}>
        BLE: pair with the QR passcode
      </Message>
      <Message y={184} from={HA_X} to={PHONE_X} discovery>
        mDNS <tspan className="nd-mono">_meshcop._udp</tspan>
      </Message>
      <Message y={232} from={PHONE_X} to={DEVICE_X}>
        BLE: Thread credentials
      </Message>
      <Message y={280} from={DEVICE_X} to={HA_X}>
        join the Thread mesh
      </Message>
      <Message y={328} from={DEVICE_X} to={HA_X} discovery>
        mDNS <tspan className="nd-mono">_matter._udp</tspan>
      </Message>

      <Node x={PHONE_X - 80} y={40} w={160} title="Phone" sub="HA app · scans MT: QR" />
      <Node x={DEVICE_X - 80} y={40} w={160} title="Device" sub="Matter over Thread" />
      <Node x={HA_X - 80} y={40} w={160} title="Home Assistant" sub="OTBR · Matter server" />
      <Node x={HA_X - 85} y={354} w={170} title="Matter integration" sub="device added" />
    </DiagramFigure>
  )
}

function Message({
  y,
  from,
  to,
  discovery = false,
  children,
}: {
  y: number
  from: number
  to: number
  /** mDNS discovery: dashed accent. */
  discovery?: boolean
  children: ReactNode
}) {
  // Stop short of the lifelines so the chevron doesn't sit on top of them.
  const inset = from < to ? 4 : -4
  // Label between the sender's lifeline and its nearest neighbour, clear of any crossed lifeline.
  const labelX = from + ((from < to ? 1 : -1) * LANE_GAP) / 2
  return (
    <g>
      <line
        x1={from + inset}
        y1={y}
        x2={to - inset}
        y2={y}
        className={cx('nd-line', discovery && 'nd-accent nd-dashed')}
        markerEnd={arrow(ID, discovery)}
      />
      <text
        x={labelX}
        y={y - 8}
        textAnchor="middle"
        className={cx('nd-small nd-halo', discovery ? 'nd-accent-text' : 'nd-muted')}
      >
        {children}
      </text>
    </g>
  )
}
