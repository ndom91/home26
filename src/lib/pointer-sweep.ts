import type { PointerEvent } from 'react'

// Pointer-driven accent sweep + tilt shared by the home detail cards
// (src/routes/index.tsx) and the project cards (src/components/ProjectCard.tsx).
//
// It writes three CSS custom properties the `pointer-sweep` and `sweep-edge`
// utilities (styles.css) read: `--hover-x` (sweep position), `--hover-tilt`
// (sweep angle, follows pointer velocity), and `--hover-color-strength` (sweep
// intensity). A rAF loop eases the live values toward their targets for a
// trailing feel. On enter it also measures each `.sweep-edge` child's offset
// (`--badge-x`) so its border glow can line up with the sweep. Honors
// prefers-reduced-motion by skipping the animation entirely.
//
// Handlers are typed against HTMLElement so they spread onto any element.

type SweepState = {
  x: number
  tilt: number
  strength: number
  targetX: number
  targetTilt: number
  targetStrength: number
  lastX: number
  lastTime: number
  velocity: number
  frame?: number
  idleTimer?: number
}

const sweeps = new WeakMap<HTMLElement, SweepState>()

const reducedMotion =
  typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)')

// EMA blend applied to the raw pointer velocity before it drives the tilt
// target. Lower = smoother/laggier angle response (eases direction flips through
// zero instead of snapping). The rAF loop below then eases the live tilt toward
// that already-smoothed target.
const VELOCITY_SMOOTHING = 0.08
const IDLE_COLOR_STRENGTH = 0.58
const MAX_COLOR_STRENGTH = 1.62
const BASE_COLOR_STRENGTH = 0.72
const COLOR_VELOCITY_GAIN = 0.74
const COLOR_IDLE_DELAY_MS = 1000

// Tilt in degrees. Pointer velocity is mapped through an ease-in power curve so
// slow movement stays near MIN_TILT and only fast movement approaches MAX_TILT.
// SPEED_REF: velocity (px/ms) that reaches full tilt; EXPONENT: >1 flattens the
// low-speed end (higher = flatter/slower ramp before it kicks in).
const MIN_TILT = 2
const MAX_TILT = 20
const TILT_SPEED_REF = 0.9
const TILT_EXPONENT = 3.4

// Per-frame easing toward the targets.
const X_EASE = 0.11
const TILT_EASE = 0.12
const STRENGTH_EASE = 0.12

function writeSweep(el: HTMLElement, state: SweepState) {
  el.style.setProperty('--hover-x', `${state.x}px`)
  el.style.setProperty('--hover-tilt', `${state.tilt}deg`)
  el.style.setProperty('--hover-color-strength', `${state.strength}`)
}

function startSweep(el: HTMLElement, x: number) {
  const state: SweepState = {
    x,
    tilt: MIN_TILT,
    strength: 1,
    targetX: x,
    targetTilt: MIN_TILT,
    targetStrength: 1,
    lastX: x,
    lastTime: performance.now(),
    velocity: 0,
  }
  sweeps.set(el, state)
  writeSweep(el, state)
}

function followPointer(el: HTMLElement, state: SweepState) {
  state.x += (state.targetX - state.x) * X_EASE
  state.tilt += (state.targetTilt - state.tilt) * TILT_EASE
  state.strength += (state.targetStrength - state.strength) * STRENGTH_EASE
  writeSweep(el, state)

  if (
    Math.abs(state.targetX - state.x) < 0.5 &&
    Math.abs(state.targetTilt - state.tilt) < 0.1 &&
    Math.abs(state.targetStrength - state.strength) < 0.01
  ) {
    state.frame = undefined
    return
  }

  state.frame = requestAnimationFrame(() => followPointer(el, state))
}

function ensureFrame(el: HTMLElement, state: SweepState) {
  if (state.frame === undefined) {
    state.frame = requestAnimationFrame(() => followPointer(el, state))
  }
}

function handlePointerEnter(event: PointerEvent<HTMLElement>) {
  if (reducedMotion?.matches) return
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  startSweep(el, event.clientX - rect.left)
  // Offsets for `sweep-edge` children; measured once per hover, not per frame.
  for (const edge of el.querySelectorAll<HTMLElement>('.sweep-edge')) {
    edge.style.setProperty('--badge-x', `${edge.getBoundingClientRect().left - rect.left}px`)
  }
}

function handlePointerMove(event: PointerEvent<HTMLElement>) {
  if (reducedMotion?.matches) return
  const el = event.currentTarget
  const targetX = event.clientX - el.getBoundingClientRect().left
  const state = sweeps.get(el)

  if (!state) {
    startSweep(el, targetX)
    return
  }

  const now = performance.now()
  const elapsed = Math.max(now - state.lastTime, 1)
  const rawVelocity = (targetX - state.lastX) / elapsed
  state.velocity += (rawVelocity - state.velocity) * VELOCITY_SMOOTHING
  const direction = state.velocity < 0 ? -1 : 1
  const speed = Math.abs(state.velocity)
  const tiltProgress = Math.min(1, speed / TILT_SPEED_REF)

  state.targetX = targetX
  state.targetTilt = direction * (MIN_TILT + (MAX_TILT - MIN_TILT) * tiltProgress ** TILT_EXPONENT)
  state.targetStrength = Math.min(
    MAX_COLOR_STRENGTH,
    Math.max(IDLE_COLOR_STRENGTH, BASE_COLOR_STRENGTH + speed * COLOR_VELOCITY_GAIN)
  )
  state.lastX = targetX
  state.lastTime = now

  window.clearTimeout(state.idleTimer)
  state.idleTimer = window.setTimeout(() => {
    state.idleTimer = undefined
    state.targetStrength = IDLE_COLOR_STRENGTH
    ensureFrame(el, state)
  }, COLOR_IDLE_DELAY_MS)

  ensureFrame(el, state)
}

function handlePointerLeave(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget
  const state = sweeps.get(el)
  if (!state) return

  if (state.frame !== undefined) cancelAnimationFrame(state.frame)
  window.clearTimeout(state.idleTimer)
  sweeps.delete(el)
}

/** Absolutely positioned sweep layer for cards whose content sits above it at `z-1`. */
export const pointerSweepOverlayClass =
  'pointer-sweep pointer-events-none absolute inset-0 z-0 overflow-hidden [--sweep-inset:-30%] [--sweep-width:min(42rem,190%)] [--sweep-mid:0.12] [--sweep-peak:0.16]'

/** Pointer handlers to spread onto an element for the accent-sweep effect. */
export const pointerSweepHandlers = {
  onPointerEnter: handlePointerEnter,
  onPointerMove: handlePointerMove,
  onPointerLeave: handlePointerLeave,
}
