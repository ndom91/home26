import type { ReactNode } from 'react'

/** Card tag. Its border glows where the card's pointer sweep passes (`sweep-edge`). */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="sweep-edge border border-rule px-1.5 py-px font-body text-[11px] uppercase tracking-widest text-muted">
      {children}
    </span>
  )
}
