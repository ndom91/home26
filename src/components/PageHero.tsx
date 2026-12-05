type PageHeroProps = {
  /** Title word without the "./" prefix, e.g. "write". */
  title: string
  description: string
  meta: [primary: string, secondary: string]
  /** Optical nudge between the "./" prefix and the word. The y shift moves the prefix, so the word keeps the shared baseline. */
  titleOffset: { x: string; y: string }
}

export function PageHero({ title, description, meta, titleOffset }: PageHeroProps) {
  return (
    <div className="relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden border-b border-rule px-6 pt-12 pb-11 max-[520px]:min-h-0 max-[520px]:px-5 max-[520px]:pt-16 max-[520px]:pb-10 bg-[radial-gradient(circle_at_82%_0%,color-mix(in_oklab,var(--color-accent)_22%,transparent),transparent_34%),linear-gradient(225deg,color-mix(in_oklab,var(--color-accent)_12%,transparent),transparent_48%)]">
      <div
        className="pointer-events-none absolute inset-0 bg-(image:--grit-image) bg-size-[220px_220px] bg-repeat opacity-[0.5] dark:opacity-[0.20] mix-blend-overlay"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-end gap-12 max-[520px]:gap-4 min-[820px]:items-baseline-last min-[820px]:grid-cols-[minmax(0,1fr)_27.5rem]">
        {/* The Future only ships a 400 file; font-bold is synthesized, like the home wordmark. */}
        <h1
          data-text={`./${title}`}
          className="glitch-text m-0 flex items-baseline whitespace-nowrap font-domino text-[clamp(4rem,30vw,9.375rem)] max-[520px]:text-[clamp(4rem,21.5vw,7rem)] min-[820px]:text-[clamp(4rem,13vw,9.375rem)] font-bold leading-[0.8] tracking-[-0.075em] text-ink"
        >
          <span
            aria-hidden="true"
            className="relative text-[color-mix(in_oklab,var(--ink)_18%,var(--paper))]"
            style={{ top: `calc(-1 * ${titleOffset.y})` }}
          >
            ./
          </span>
          {/* relative so the word paints over the (also relative) prefix where they overlap */}
          <span className="relative" style={{ marginLeft: titleOffset.x }}>
            {title}
          </span>
        </h1>
        <div className="flex flex-col gap-[22px] max-[520px]:gap-3">
          <p className="m-0 text-[11px] uppercase tracking-[0.16em] text-muted">
            {meta[0]} <span className="text-blog-faint">/ {meta[1]}</span>
          </p>
          <p className="m-0 text-pretty font-body text-xl min-[820px]:text-[1.75rem] font-extralight leading-[1.16] tracking-[-0.04em] text-ink">
            {description}
          </p>
        </div>
      </div>
    </div>
  )
}
