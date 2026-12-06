/**
 * Timeline of the CrowPanel's refresh behavior, ending in the offline banner
 * that keeps a dead connection from looking healthy. Times are illustrative,
 * except the once-a-minute refresh and the two-minute banner delay from the
 * firmware. Ids use an `erd-` prefix.
 */

const AXIS_X0 = 140
const PX_PER_MINUTE = 68
const DROP_AT = 6
const BANNER_AT = DROP_AT + 2
const END_AT = 10

const LANE_HA_Y = 60
const LANE_SCREEN_Y = 120
const AXIS_Y = 186

function xAt(minute: number) {
  return AXIS_X0 + minute * PX_PER_MINUTE
}

// Middle of the two-minute window between the drop and the banner.
const GRACE_MID_X = (xAt(DROP_AT) + xAt(BANNER_AT)) / 2

// The drop itself triggers a fast redraw, so the minute-6 partial refresh is not drawn.
const PARTIAL_REFRESHES = [1, 2, 3, 4, 5]
const SERVICE_CHANGE_AT = 3.4

export function EpaperRefreshDiagram() {
  return (
    <figure className="diagram-figure not-prose my-10">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 30 900 184"
          role="img"
          aria-labelledby="erd-title erd-desc"
          className="block h-auto w-full min-w-[640px]"
        >
          <title id="erd-title">When the e-ink dashboard redraws</title>
          <desc id="erd-desc">
            While connected to Home Assistant, the panel does a partial refresh once a minute, a
            fast redraw when a service changes state, and periodic full refreshes. When the
            connection drops it redraws quickly, then keeps showing the last data. Two minutes later
            it shows an offline banner.
          </desc>

          {/* Lane labels */}
          <text x={20} y={LANE_HA_Y + 4} className="nd-eyebrow">
            Home Assistant
          </text>
          <text x={20} y={LANE_SCREEN_Y + 4} className="nd-eyebrow">
            Screen
          </text>

          {/* Guides from the connection drop and the banner down to the axis */}
          <line
            x1={xAt(DROP_AT)}
            y1={LANE_HA_Y + 6}
            x2={xAt(DROP_AT)}
            y2={AXIS_Y}
            className="nd-lifeline"
          />
          <line
            x1={xAt(BANNER_AT)}
            y1={LANE_SCREEN_Y + 14}
            x2={xAt(BANNER_AT)}
            y2={AXIS_Y}
            className="nd-leader"
          />

          {/* Home Assistant connection */}
          <rect
            x={xAt(0)}
            y={LANE_HA_Y - 4}
            width={xAt(DROP_AT) - xAt(0)}
            height={8}
            rx={4}
            className="nd-bar"
          />
          <rect
            x={xAt(DROP_AT)}
            y={LANE_HA_Y - 4}
            width={xAt(END_AT) - xAt(DROP_AT)}
            height={8}
            rx={4}
            className="nd-outline"
          />
          <text x={xAt(0)} y={LANE_HA_Y - 12} className="nd-small nd-muted">
            connected
          </text>
          <text x={xAt(DROP_AT) + 4} y={LANE_HA_Y - 12} className="nd-small nd-muted">
            connection lost
          </text>

          {/* Screen: stale period, then the banner */}
          <rect
            x={xAt(DROP_AT)}
            y={LANE_SCREEN_Y - 12}
            width={xAt(BANNER_AT) - xAt(DROP_AT)}
            height={24}
            className="nd-band"
          />
          <rect
            x={xAt(BANNER_AT)}
            y={LANE_SCREEN_Y - 12}
            width={xAt(END_AT) - xAt(BANNER_AT)}
            height={24}
            className="nd-band-accent"
          />

          <Tick minute={0} kind="full" />
          {PARTIAL_REFRESHES.map((minute) => (
            <Tick key={minute} minute={minute} />
          ))}
          <Tick minute={SERVICE_CHANGE_AT} kind="fast" />
          <Tick minute={DROP_AT} kind="fast" />
          <Tick minute={BANNER_AT} kind="banner" />

          <text x={xAt(0)} y={LANE_SCREEN_Y - 22} className="nd-small nd-muted">
            full refresh
          </text>
          <text x={xAt(1) - 1} y={LANE_SCREEN_Y - 22} className="nd-small nd-muted">
            partial refresh, once a minute
          </text>
          <text
            x={GRACE_MID_X}
            y={LANE_SCREEN_Y - 22}
            textAnchor="middle"
            className="nd-small nd-muted"
          >
            still shows old data
          </text>
          <text x={xAt(BANNER_AT) + 6} y={LANE_SCREEN_Y - 22} className="nd-small nd-accent-text">
            offline banner
          </text>
          <text
            x={xAt(SERVICE_CHANGE_AT)}
            y={LANE_SCREEN_Y + 30}
            textAnchor="middle"
            className="nd-small nd-muted"
          >
            service changed: fast redraw
          </text>
          <text
            x={xAt(DROP_AT)}
            y={LANE_SCREEN_Y + 30}
            textAnchor="middle"
            className="nd-small nd-muted nd-halo"
          >
            dropped: fast redraw
          </text>

          {/* Two-minute grace period, measured on the axis */}
          <line
            x1={xAt(DROP_AT)}
            y1={AXIS_Y - 12}
            x2={xAt(BANNER_AT)}
            y2={AXIS_Y - 12}
            className="nd-line nd-accent"
          />
          <text
            x={GRACE_MID_X}
            y={AXIS_Y - 17}
            textAnchor="middle"
            className="nd-mono nd-accent-text nd-halo"
          >
            2 min
          </text>

          {/* Time axis */}
          <line x1={xAt(0)} y1={AXIS_Y} x2={xAt(END_AT)} y2={AXIS_Y} className="nd-line" />
          {Array.from({ length: END_AT / 2 + 1 }, (_, i) => i * 2).map((minute) => (
            <g key={minute}>
              <line
                x1={xAt(minute)}
                y1={AXIS_Y}
                x2={xAt(minute)}
                y2={AXIS_Y + 4}
                className="nd-line"
              />
              <text
                x={xAt(minute)}
                y={AXIS_Y + 18}
                textAnchor="middle"
                className="nd-mono nd-faint"
              >
                {minute === END_AT ? `${minute} min` : minute}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 text-center font-reading text-blog-muted text-sm">
        E-paper keeps its last image, so a dead connection would look healthy. After two minutes
        without data, the panel says so.
      </figcaption>
    </figure>
  )
}

type TickKind = 'partial' | 'fast' | 'full' | 'banner'

const TICK_STYLE: Record<TickKind, { height: number; className: string }> = {
  partial: { height: 18, className: 'nd-bar' },
  fast: { height: 22, className: 'nd-tick-strong' },
  full: { height: 26, className: 'nd-bar' },
  banner: { height: 26, className: 'nd-gate' },
}

/** One redraw on the screen lane. */
function Tick({ minute, kind = 'partial' }: { minute: number; kind?: TickKind }) {
  const { height, className } = TICK_STYLE[kind]
  return (
    <rect
      x={xAt(minute) - 1.5}
      y={LANE_SCREEN_Y - height / 2}
      width={3}
      height={height}
      rx={1.5}
      className={className}
    />
  )
}
