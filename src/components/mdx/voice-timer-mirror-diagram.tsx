import { arrow, DiagramFigure, Node } from './diagram-primitives'

const ID = 'vtm'

/**
 * How a Voice PE timer reaches the desk panel. Accent marks the ESPHome mirror
 * into the helper, and the device setting that has to be on for it to work.
 */

const ROW_Y = 150
const LINE_Y = ROW_Y + 27

const VOICE = { x: 0, w: 110 }
const HELPER = { x: 285, w: 120 }
const PANEL = { x: 555, w: 125 }
const VOICE_CX = VOICE.x + VOICE.w / 2
const GATE_X = 175
// Centers of the two edges, where their labels sit.
const MIRROR_MID = (VOICE.x + VOICE.w + HELPER.x) / 2
const WATCH_MID = (HELPER.x + HELPER.w + PANEL.x) / 2

export function VoiceTimerMirrorDiagram() {
  return (
    <DiagramFigure
      id={ID}
      viewBox="0 0 680 292"
      title="Mirroring a Voice PE timer into Home Assistant"
      description="Assist hands a voice timer to the Voice PE, where it lives on the device with its LED ring and alarm. The Voice PE's ESPHome timer hooks call Home Assistant actions that start, cancel, and finish the timer.kitchen helper. Those calls are blocked until the device is allowed to perform Home Assistant actions. The desk panel subscribes to timer.kitchen over the websocket and counts down to finishes_at."
      caption="The Voice PE keeps its native timer and mirrors it into a helper, so anything on the websocket can see it."
    >
      <text x={VOICE.x} y={24} className="nd-eyebrow">
        ESPHome satellite
      </text>
      <text x={HELPER.x} y={24} className="nd-eyebrow">
        Home Assistant
      </text>
      <text x={PANEL.x} y={24} className="nd-eyebrow">
        Websocket
      </text>

      {/* Assist hands the timer to the satellite, where nothing else can see it */}
      <path
        d={`M ${HELPER.x - 2} 77 H ${VOICE_CX + 12} Q ${VOICE_CX} 77 ${VOICE_CX} 89 V ${ROW_Y - 2}`}
        className="nd-line"
        markerEnd={arrow(ID)}
      />
      <text x={170} y={69} textAnchor="middle" className="nd-mono nd-muted">
        on_timer_started
      </text>
      <text x={170} y={96} textAnchor="middle" className="nd-small nd-muted">
        the timer lives on the device
      </text>

      {/* The mirror: ESPHome calls back into Home Assistant */}
      <line
        x1={VOICE.x + VOICE.w}
        y1={LINE_Y}
        x2={HELPER.x - 2}
        y2={LINE_Y}
        className="nd-line nd-accent"
        markerEnd={arrow(ID, true)}
      />
      <text x={MIRROR_MID} y={LINE_Y - 9} textAnchor="middle" className="nd-mono nd-accent-text">
        homeassistant.service
      </text>
      <rect x={GATE_X - 2} y={LINE_Y - 8} width={4} height={16} rx={2} className="nd-gate" />
      <line x1={GATE_X} y1={LINE_Y + 9} x2={GATE_X} y2={248} className="nd-leader" />
      <text x={GATE_X - 14} y={264} className="nd-small nd-accent-text">
        blocked until “Allow the device to perform
      </text>
      <text x={GATE_X - 14} y={280} className="nd-small nd-accent-text">
        Home Assistant actions” is on
      </text>

      <text x={VOICE.x} y={ROW_Y + 74} className="nd-small nd-muted">
        keeps LED ring and alarm
      </text>

      {/* The panel watches the helper */}
      <line
        x1={HELPER.x + HELPER.w}
        y1={LINE_Y}
        x2={PANEL.x - 2}
        y2={LINE_Y}
        className="nd-line"
        markerEnd={arrow(ID)}
      />
      <text x={WATCH_MID} y={LINE_Y - 9} textAnchor="middle" className="nd-mono nd-muted">
        subscribe_entities
      </text>
      <text x={WATCH_MID} y={LINE_Y + 21} textAnchor="middle" className="nd-mono nd-muted">
        finishes_at
      </text>

      <Node x={HELPER.x} y={50} w={HELPER.w} title="Assist" sub="“set a timer…”" />
      <Node x={VOICE.x} y={ROW_Y} w={VOICE.w} title="Voice PE" sub="native timer" />
      <Node x={HELPER.x} y={ROW_Y} w={HELPER.w} title="Timer helper" sub="timer.kitchen" mono />
      <Node x={PANEL.x} y={ROW_Y} w={PANEL.w} title="Desk panel" sub="countdown, flash" />
    </DiagramFigure>
  )
}
