/**
 * One realistic support message, tagged line by line with what the on-device
 * worker did with it. Accent lines reached the model. Ids use a `mmd-` prefix.
 */

const MESSAGE_X = 150
const GUTTER_X = 134
const TAG_X = 590

type Line = {
  y: number
  /** Plain text, or a leading text with a masked mono tail. */
  text: string
  masked?: string
  mono?: boolean
  translated: boolean
}

const LINES: Line[] = [
  { y: 66, text: 'Hallo, seit dem Update kann ich mich nicht mehr anmelden.', translated: true },
  { y: 92, text: 'Die App zeigt immer diesen Fehler:', translated: true },
  { y: 118, text: 'Error: invalid_grant (refresh token expired)', mono: true, translated: false },
  {
    y: 144,
    text: 'Ich habe es hier versucht: ',
    masked: 'app.example.com/login',
    translated: true,
  },
  { y: 186, text: '> On Mon, 3 Mar, Support wrote:', mono: true, translated: false },
  { y: 210, text: '> Which version of the app are you on?', mono: true, translated: false },
]

// The quoted reply is detected and skipped as one block, so it gets one gutter bar and one tag.
const QUOTE_TOP = 172
const QUOTE_BOTTOM = 216

export function MixedMessageDiagram() {
  return (
    <figure className="diagram-figure not-prose my-10">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 900 236"
          role="img"
          aria-labelledby="mmd-title mmd-desc"
          className="block h-auto w-full min-w-[640px]"
        >
          <title id="mmd-title">How the on-device worker handled one mixed-language message</title>
          <desc id="mmd-desc">
            A German support message. The two German sentences are translated. A pasted English
            error line is skipped. A German sentence containing a URL is translated with the URL
            masked out. A quoted English reply at the bottom is skipped as one block.
          </desc>

          <text x={MESSAGE_X} y={26} className="nd-eyebrow">
            One customer message
          </text>
          <text x={TAG_X} y={26} className="nd-eyebrow">
            What the worker did
          </text>

          {LINES.map((line) => {
            const isQuote = line.text.startsWith('>')
            const textClass = [
              'nd-body',
              line.mono ? 'nd-mono' : '',
              line.translated ? '' : 'nd-muted',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <g key={line.y}>
                {!isQuote && (
                  <rect
                    x={GUTTER_X}
                    y={line.y - 14}
                    width={3}
                    height={19}
                    rx={1.5}
                    className={line.translated ? 'nd-gate' : 'nd-gutter-muted'}
                  />
                )}
                <text x={MESSAGE_X} y={line.y} className={textClass}>
                  {line.text}
                  {line.masked && <tspan className="nd-mono nd-body nd-muted">{line.masked}</tspan>}
                </text>
              </g>
            )
          })}
          <rect
            x={GUTTER_X}
            y={QUOTE_TOP}
            width={3}
            height={QUOTE_BOTTOM - QUOTE_TOP}
            rx={1.5}
            className="nd-gutter-muted"
          />

          <Tag y={66} accent="translate" />
          <Tag y={92} accent="translate" />
          <Tag y={118} muted="skip · English" />
          <Tag y={144} accent="translate" muted=" · URL masked" />
          <line
            x1={TAG_X - 12}
            y1={QUOTE_TOP + 2}
            x2={TAG_X - 12}
            y2={QUOTE_BOTTOM - 2}
            className="nd-divider"
          />
          <Tag y={198} muted="skip · quoted English, one block" />
        </svg>
      </div>
      <figcaption className="mt-3 text-center font-reading text-blog-muted text-sm">
        Only the highlighted lines reached the model. Every other kind of input needed its own rule
        to keep it out.
      </figcaption>
    </figure>
  )
}

function Tag({ y, accent, muted }: { y: number; accent?: string; muted?: string }) {
  return (
    <text x={TAG_X} y={y} className="nd-small">
      {accent && <tspan className="nd-accent-text">{accent}</tspan>}
      {muted && <tspan className="nd-muted">{muted}</tspan>}
    </text>
  )
}
