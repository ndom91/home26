import { arrow, DiagramFigure, Node } from './diagram-primitives'

const ID = 'shd'

/**
 * The three independent parts of one SSH connection, each with the `ssh -vv`
 * line that reveals it.
 */

// Client and server are a header node with a dashed lifeline below it.
const CLIENT_X = 75
const SERVER_X = 605
const MID_X = (CLIENT_X + SERVER_X) / 2
const LANE_X1 = CLIENT_X + 4
const LANE_X2 = SERVER_X - 4

type Lane = {
  y: number
  title: string
  purpose: string
  /** The `ssh -vv` output line that shows what this lane negotiated. */
  debug: string
  direction: 'both' | 'to-client' | 'to-server'
}

const LANES: Lane[] = [
  {
    y: 122,
    title: 'Key exchange',
    purpose: 'encrypts the session',
    debug: 'kex: algorithm: mlkem768x25519-sha256',
    direction: 'both',
  },
  {
    y: 182,
    title: 'Host key',
    purpose: 'the server proves who it is',
    debug: 'kex: host key algorithm: ssh-mldsa44-ed25519',
    direction: 'to-client',
  },
  {
    y: 242,
    title: 'User key',
    purpose: 'you prove who you are',
    debug: 'Server accepts key: … MLDSA44-ED25519',
    direction: 'to-server',
  },
]

export function SshHandshakeDiagram() {
  return (
    <DiagramFigure
      id={ID}
      viewBox="0 0 680 290"
      title="The three parts of an SSH connection"
      description="Between client and server, an SSH connection negotiates three things separately: the key exchange that encrypts the session, the server's host key, and your user key. Each one shows up as its own line in ssh -vv output."
      caption={
        <>
          Each part is negotiated separately, and <code>ssh -vv</code> prints a line for each.
          Upgrading one doesn’t change the others.
        </>
      }
    >
      <text x={MID_X} y={22} textAnchor="middle" className="nd-eyebrow">
        One connection, three separate choices
      </text>

      <line x1={CLIENT_X} y1={94} x2={CLIENT_X} y2={262} className="nd-lifeline" />
      <line x1={SERVER_X} y1={94} x2={SERVER_X} y2={262} className="nd-lifeline" />

      {LANES.map((lane) => (
        <g key={lane.title}>
          <LaneLine lane={lane} />
          <text x={MID_X} y={lane.y - 12} textAnchor="middle" className="nd-body">
            {lane.title}
            <tspan className="nd-small nd-muted"> · {lane.purpose}</tspan>
          </text>
          <text x={MID_X} y={lane.y + 20} textAnchor="middle" className="nd-mono nd-accent-text">
            {lane.debug}
          </text>
        </g>
      ))}

      <Node x={CLIENT_X - 65} y={40} w={130} title="Client" sub="ssh 10.6p2" mono />
      <Node x={SERVER_X - 65} y={40} w={130} title="Server" sub="sshd 10.6p2" mono />
    </DiagramFigure>
  )
}

function LaneLine({ lane }: { lane: Lane }) {
  // Draw toward the receiving side so the end marker points the right way.
  const toClient = lane.direction === 'to-client'
  return (
    <line
      x1={toClient ? LANE_X2 : LANE_X1}
      y1={lane.y}
      x2={toClient ? LANE_X1 : LANE_X2}
      y2={lane.y}
      className="nd-line"
      markerStart={lane.direction === 'both' ? arrow(ID) : undefined}
      markerEnd={arrow(ID)}
    />
  )
}
