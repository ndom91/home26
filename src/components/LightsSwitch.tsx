import type { ReactNode } from 'react'
import type { useThemeToggle } from '../lib/use-theme-toggle'

type LightsSwitchProps = ReturnType<typeof useThemeToggle> & {
  className: string
  /** Cell content. Swap any state text with dark: classes, not isLight, so the
   * prerendered HTML is right before hydration. */
  children: ReactNode
}

/** The Lights theme switch, shared by the desktop rail and the phone bar. */
export function LightsSwitch({ isLight, toggleTheme, className, children }: LightsSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label="Lights"
      aria-checked={isLight}
      onClick={toggleTheme}
      // Kept out of the root snapshot so the value swaps live while the page reveals.
      className={`cursor-pointer [view-transition-name:disabled] ${className}`}
    >
      {children}
    </button>
  )
}
