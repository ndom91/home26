/**
 * What each tested connection negotiated, one column per part of the
 * connection. Accent dots are hybrid post-quantum. Ids use a `srd-` prefix.
 */

const LABEL_X = 20
const COLUMNS = [
  { label: 'Key exchange', x: 300 },
  { label: 'Host key', x: 500 },
  { label: 'User key', x: 700 },
]

type Cell = { algorithm: string; hybrid: boolean }
type Row = { name: string; note: string; cells: [Cell, Cell, Cell] }

const ROWS: Row[] = [
  {
    name: 'OPNsense',
    note: 'default order',
    cells: [
      { algorithm: 'mlkem768x25519', hybrid: true },
      { algorithm: 'ssh-ed25519', hybrid: false },
      { algorithm: 'mldsa44-ed25519', hybrid: true },
    ],
  },
  {
    name: 'OPNsense',
    note: 'host key forced',
    cells: [
      { algorithm: 'mlkem768x25519', hybrid: true },
      { algorithm: 'ssh-mldsa44-ed25519', hybrid: true },
      { algorithm: 'mldsa44-ed25519', hybrid: true },
    ],
  },
  {
    name: 'Debian 13 / Ubuntu 26.04',
    note: 'current packages',
    cells: [
      { algorithm: 'mlkem768x25519', hybrid: true },
      { algorithm: 'ssh-ed25519', hybrid: false },
      { algorithm: 'rsa', hybrid: false },
    ],
  },
]

const FIRST_ROW_Y = 70
const ROW_STEP = 42

export function SshResultsDiagram() {
  return (
    <figure className="diagram-figure not-prose my-10">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 900 172"
          role="img"
          aria-labelledby="srd-title srd-desc"
          className="block h-auto w-full min-w-[640px]"
        >
          <title id="srd-title">What each test connection negotiated</title>
          <desc id="srd-desc">
            OPNsense with default preferences: hybrid key exchange, classical Ed25519 host key,
            hybrid user key. OPNsense with the host key forced: all three hybrid. Debian and Ubuntu:
            hybrid key exchange, classical Ed25519 host key, classical RSA user key.
          </desc>

          <text x={LABEL_X} y={26} className="nd-eyebrow">
            Connection
          </text>
          {COLUMNS.map((column) => (
            <text key={column.label} x={column.x} y={26} className="nd-eyebrow">
              {column.label}
            </text>
          ))}

          {ROWS.map((row, r) => {
            const y = FIRST_ROW_Y + r * ROW_STEP
            return (
              <g key={`${row.name}-${row.note}`}>
                <line x1={LABEL_X} y1={y - 26} x2={880} y2={y - 26} className="nd-divider" />
                <text x={LABEL_X} y={y} className="nd-body">
                  {row.name}
                  <tspan className="nd-small nd-muted"> · {row.note}</tspan>
                </text>
                {row.cells.map((cell, i) => (
                  <g key={COLUMNS[i].label}>
                    <circle
                      cx={COLUMNS[i].x + 5}
                      cy={y - 4}
                      r={4.5}
                      className={cell.hybrid ? 'nd-dot-on' : 'nd-dot-off'}
                    />
                    <text
                      x={COLUMNS[i].x + 18}
                      y={y}
                      className={cell.hybrid ? 'nd-mono' : 'nd-mono nd-muted'}
                    >
                      {cell.algorithm}
                    </text>
                  </g>
                ))}
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className="mt-3 text-center font-reading text-blog-muted text-sm">
        Accent dots are hybrid post-quantum. Every connection got a post-quantum key exchange, even
        where the keys stayed classical.
      </figcaption>
    </figure>
  )
}
