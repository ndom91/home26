import type { ReactNode } from 'react'
import { arrow, cx, DiagramFigure, Node } from './diagram-primitives'

const ID = 'bod'

/**
 * Sequence diagram of Domino Frame's Web Bluetooth onboarding. Accent marks the
 * custom BLE GATT writes.
 */

const BROWSER_X = 90
const API_X = 340
const FRAME_X = 590
// Labels sit between the browser and API lifelines, clear of both.
const LABEL_X = (BROWSER_X + API_X) / 2
const LIFELINE_BOTTOM = 400

export function BleOnboardingDiagram() {
  return (
    <DiagramFigure
      id={ID}
      viewBox="0 28 680 392"
      title="Domino Frame onboarding over Web Bluetooth"
      description="The browser connects to the frame's BLE service, registers the frame with the API and gets back an API key, then writes Wi-Fi credentials and the frame configuration to BLE characteristics and sends complete_setup. The frame joins Wi-Fi with NetworkManager and saves config.json."
      caption={
        <>
          The browser registers the frame for an API key, then hands it Wi-Fi and config over BLE
          before <code>complete_setup</code>.
        </>
      }
    >
      {[BROWSER_X, API_X, FRAME_X].map((x) => (
        <line key={x} x1={x} y1={94} x2={x} y2={LIFELINE_BOTTOM} className="nd-lifeline" />
      ))}

      <Message y={136} from={BROWSER_X} to={FRAME_X}>
        scan, connect <tspan className="nd-mono">DominoFrame-*</tspan>
      </Message>
      <Message y={184} from={BROWSER_X} to={API_X}>
        register frame
      </Message>
      <Message y={222} from={API_X} to={BROWSER_X} dashed>
        API key
      </Message>
      <Message y={272} from={BROWSER_X} to={FRAME_X} accent>
        write Wi-Fi credentials
      </Message>
      <Message y={310} from={BROWSER_X} to={FRAME_X} accent>
        write config · name, host, API key
      </Message>
      <Message y={348} from={BROWSER_X} to={FRAME_X} accent>
        <tspan className="nd-mono">complete_setup</tspan>
      </Message>

      {/* Bracket naming the three writes as BLE characteristics, left of the browser */}
      <line x1={BROWSER_X - 12} y1={258} x2={BROWSER_X - 12} y2={352} className="nd-divider" />
      <text x={BROWSER_X - 22} y={302} textAnchor="end" className="nd-small nd-muted">
        BLE GATT
      </text>
      <text x={BROWSER_X - 22} y={317} textAnchor="end" className="nd-small nd-muted">
        writes
      </text>

      <Node x={BROWSER_X - 75} y={40} w={150} title="Browser" sub="Web Bluetooth" />
      <Node x={API_X - 75} y={40} w={150} title="API" sub="Next.js on Vercel" />
      <Node x={FRAME_X - 75} y={40} w={150} title="Frame" sub="Go app · BlueZ" />
      <Node x={FRAME_X - 85} y={364} w={170} title="Join Wi-Fi" sub="nmcli → config.json" mono />
    </DiagramFigure>
  )
}

function Message({
  y,
  from,
  to,
  accent = false,
  dashed = false,
  children,
}: {
  y: number
  from: number
  to: number
  accent?: boolean
  dashed?: boolean
  children: ReactNode
}) {
  // Stop short of the lifelines so the chevron doesn't sit on top of them.
  const inset = from < to ? 4 : -4
  const lineClass = cx('nd-line', accent && 'nd-accent', dashed && 'nd-dashed')
  return (
    <g>
      <line
        x1={from + inset}
        y1={y}
        x2={to - inset}
        y2={y}
        className={lineClass}
        markerEnd={accent ? arrow(ID, true) : arrow(ID)}
      />
      <text
        x={LABEL_X}
        y={y - 8}
        textAnchor="middle"
        className={accent ? 'nd-small nd-accent-text nd-halo' : 'nd-small nd-muted nd-halo'}
      >
        {children}
      </text>
    </g>
  )
}
