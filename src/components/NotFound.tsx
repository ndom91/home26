import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { Link } from '@tanstack/react-router'
import { EyebrowBars } from './EyebrowBars'
import { LifeField } from './LifeField'
import { mobileNavClearance } from './MobileNav'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

export function NotFound() {
  return (
    <div
      data-page="not-found"
      className={`relative grid min-h-dvh grid-rows-[1fr_auto] overflow-hidden bg-paper font-body text-ink ${mobileNavClearance}`}
    >
      <LifeField />

      <SiteHeader />

      <main
        className="relative z-1 grid place-items-center px-6 pt-[calc(var(--rail-h)+4rem)] pb-16 md:px-24 sm:pt-[calc(var(--rail-h)+6rem)] sm:pb-24"
        aria-labelledby="notfound-title"
      >
        <div className="w-full max-w-7xl">
          <EyebrowBars className="mb-6" />

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_32rem] lg:items-end">
            <h1
              id="notfound-title"
              data-text="404"
              className="glitch-text m-0 min-w-0 text-balance font-heading text-[clamp(6rem,12vw,9.5rem)] font-extrabold uppercase leading-[0.85] tracking-[-0.02em] text-blog-text"
            >
              404
            </h1>

            <div className="border border-rule bg-paper/75 p-5 backdrop-blur-sm lg:self-end">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Dead cell</p>
              <p className="mt-3 text-pretty text-sm leading-6 text-muted">
                Underpopulation. This page had too few living neighbors and didn&rsquo;t survive to
                the next generation.
              </p>
              <p className="mt-2 text-pretty text-sm leading-6 text-muted">
                Maybe the link is stale, or the URL took a wrong turn.
              </p>

              <nav
                className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.7rem] uppercase tracking-[0.16em] [&>a]:relative [&>a]:inline-flex [&>a]:items-center [&>a]:transition-colors [&>a]:hover:text-accent"
                aria-label="Recover"
              >
                <Link to="/" className="gap-2">
                  <ArrowLeft aria-hidden="true" size={16} />
                  Home
                </Link>
                <Link to="/blog">Read the blog</Link>
                <Link to="/projects">See the projects</Link>
              </nav>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
