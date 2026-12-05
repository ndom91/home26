import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { createFileRoute, Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { OrbGlobe } from '../components/OrbGlobe'
import { SiteHeader } from '../components/SiteHeader'
import { type BlogPost, getPublishedPosts } from '../lib/blog'
import { fontPreload } from '../lib/font-preload'
import { pointerSweepHandlers } from '../lib/pointer-sweep'
import { getProjects, type Project } from '../lib/projects'
import { canonicalLink } from '../lib/social-meta'

export const Route = createFileRoute('/')({
  head: () => ({
    links: [
      canonicalLink('/'),
      fontPreload('/the-future-regular.woff2'),
      fontPreload('/fonts/ibm-plex-mono-200.woff2'),
      fontPreload('/PPNeueMontreal-Variable.woff2'),
    ],
  }),
  component: Home,
})

// Small grey text. Both pairs clear 4.5:1 on --paper.
const faintClass = 'text-muted dark:text-blog-empty'
const rowHoverClass =
  'transition-colors hover:bg-blog-hover dark:hover:bg-blog-panel motion-reduce:transition-none'
const rowTitleHoverClass =
  'transition-colors group-hover/row:text-accent motion-reduce:transition-none'
const tableRowClass = 'grid h-[52px] items-center border-b border-rule px-6'

// accentClass tints each About row's hover sweep (desktop table only).
const badges = [
  {
    prefix: 'At',
    value: 'Plain',
    href: 'https://plain.com',
    accentClass: '[--detail-accent:88_135_50]',
  },
  { prefix: 'In', value: 'Berlin', accentClass: '[--detail-accent:8_151_154]' },
  { prefix: 'Always', value: 'Building', accentClass: '[--detail-accent:219_126_39]' },
  { prefix: 'Source', value: 'Open', accentClass: '[--detail-accent:118_76_153]' },
] as const

const tagline = 'Software Engineer · Open Source · Linux · Woodworking · Electronics'

const footerLinks = [
  ['GitHub', 'https://github.com/ndom91'],
  ['Bluesky', 'https://bsky.app/ndom91'],
  ['Email', 'mailto:home@ndo.dev'],
] as const

function projectHref(project: Project) {
  return project.demo ?? project.repo ?? '/projects'
}

function postDate(post: BlogPost) {
  return post.publishedAt.slice(0, 10)
}

function Home() {
  const posts = getPublishedPosts()
  const projects = getProjects()
  // Featured first, then the rest of the live ones, in authored order.
  const shownProjects = projects
    .filter((project) => project.featured || project.status === 'live')
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))

  return (
    <main
      data-page="home"
      className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-paper font-body text-ink"
    >
      {/* Centred 70px in from the top-right corner (35px on phones), so only its lower-left quarter shows. */}
      <OrbGlobe className="pointer-events-none absolute top-[-45px] right-[70px] w-[800px] translate-x-1/2 -translate-y-1/2 opacity-20 dark:opacity-[0.22] max-[520px]:top-[-22px] max-[520px]:right-[35px] max-[520px]:w-[520px]" />

      <SiteHeader overlay />

      <section
        className="relative flex flex-col justify-end border-b border-rule px-6 pt-12 pb-11 min-[521px]:min-h-[340px] min-[521px]:grow-3 max-[520px]:px-5 max-[520px]:pt-[140px] max-[520px]:pb-10"
        aria-labelledby="home-title"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-(image:--grit-image) bg-size-[220px_220px] bg-repeat opacity-[0.5] mix-blend-overlay dark:opacity-[0.20]"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid w-full max-w-7xl items-end gap-12 max-[820px]:gap-7 min-[821px]:grid-cols-[minmax(0,1fr)_27.5rem]">
          {/* Desktop size tracks the space left of the 27.5rem column; "domino" is about 3.1em wide. */}
          <h1
            id="home-title"
            data-text=".domino"
            className="glitch-text m-0 whitespace-nowrap font-domino text-[clamp(4rem,24vw,9rem)] font-bold leading-[0.8] tracking-[-0.075em] min-[821px]:text-[clamp(4rem,calc((100vw-34rem)/3.2),11rem)] max-[520px]:text-[clamp(4rem,26.5vw,7rem)]"
          >
            .domino
          </h1>
          <div className="flex flex-col gap-[22px]">
            <p className="m-0 text-pretty font-body text-[1.75rem] font-extralight leading-[1.16] tracking-[-0.04em] max-[520px]:text-[21px]">
              I like building web tools, developer systems, and the occasional over-engineered side
              quest.
            </p>
            {/* From 1024px the About column in the index table replaces these. */}
            <ul
              aria-label="About"
              className="m-0 flex list-none flex-wrap gap-2 p-0 min-[1024px]:hidden"
            >
              {badges.map((badge) => (
                <li
                  key={badge.prefix}
                  className="flex border border-rule text-[11px] uppercase tracking-[0.12em] text-ink"
                >
                  {'href' in badge ? (
                    <a
                      href={badge.href}
                      target="_blank"
                      rel="noreferrer"
                      // The pseudo-element stretches the tap target to 44px without growing the badge.
                      className="relative px-[9px] py-[3px] transition-colors before:absolute before:inset-x-0 before:-inset-y-[10px] before:content-[''] hover:text-accent motion-reduce:transition-none"
                    >
                      <span className={faintClass}>{badge.prefix}</span> {badge.value}{' '}
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span className="px-[9px] py-[3px]">
                      <span className={faintClass}>{badge.prefix}</span> {badge.value}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <IndexTable posts={posts.slice(0, 4)} projects={shownProjects.slice(0, 4)} />
      <MobileIndex
        posts={posts.slice(0, 3)}
        postCount={posts.length}
        projects={shownProjects.slice(0, 3)}
        projectCount={projects.length}
      />

      <footer className="relative flex items-center justify-between gap-6 border-t border-rule px-6 py-2 text-xs uppercase tracking-[0.2em] text-muted max-[520px]:border-t-0 max-[520px]:px-5 max-[520px]:py-4">
        <span className="min-w-0 truncate max-[520px]:hidden">{tagline}</span>
        <nav aria-label="Elsewhere" className="flex shrink-0 gap-x-7">
          {footerLinks.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="inline-flex min-h-11 items-center transition-colors hover:text-accent motion-reduce:transition-none"
            >
              {label}
            </a>
          ))}
        </nav>
      </footer>
    </main>
  )
}

function PostLink({ post, className }: { post: BlogPost; className: string }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className={`group/row ${rowHoverClass} ${className}`}
    >
      <time dateTime={postDate(post)} className={`font-mono text-xs ${faintClass}`}>
        {postDate(post)}
      </time>
      <span className={`truncate font-reading text-base ${rowTitleHoverClass}`}>{post.title}</span>
    </Link>
  )
}

function ProjectLink({ project, className }: { project: Project; className: string }) {
  return (
    <a
      href={projectHref(project)}
      target="_blank"
      rel="noreferrer"
      className={`group/row ${rowHoverClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${project.status === 'live' ? 'bg-emerald-700 dark:bg-emerald-500' : 'bg-rule'}`}
      />
      <span className={`truncate text-[13px] ${rowTitleHoverClass}`}>{project.title}</span>
      <span className={`ps-4 text-[11px] ${faintClass}`}>{project.tags[0]}</span>
    </a>
  )
}

type ColumnHeaderProps = {
  id: string
  label: string
  link?: { to: '/blog' | '/projects'; label: string }
}

function ColumnHeader({ id, label, link }: ColumnHeaderProps) {
  return (
    <header className="flex h-[46px] items-center justify-between border-b border-rule px-6">
      <h2 id={id} className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-muted">
        {label}
      </h2>
      {link && (
        <Link
          to={link.to}
          className="relative inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-accent before:absolute before:-inset-3 before:content-['']"
        >
          {link.label} <ArrowRight aria-hidden="true" size={14} />
        </Link>
      )}
    </header>
  )
}

function AboutColumn() {
  return (
    <section
      aria-labelledby="index-about"
      className="hidden min-w-0 border-r border-rule min-[1024px]:block"
    >
      <ColumnHeader id="index-about" label="About" />
      <dl className="m-0">
        {badges.map((badge) => (
          <div
            key={badge.prefix}
            className={`pointer-sweep relative ${tableRowClass} grid-cols-[112px_minmax(0,1fr)] overflow-hidden ${badge.accentClass}`}
            {...pointerSweepHandlers}
          >
            <dt className={`relative z-1 text-[11px] uppercase tracking-[0.16em] ${faintClass}`}>
              {badge.prefix}
            </dt>
            <dd className="relative z-1 m-0 truncate font-reading text-base">{badge.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function IndexTable({ posts, projects }: { posts: BlogPost[]; projects: Project[] }) {
  return (
    <div className="relative mx-auto grid w-full max-w-7xl grow grid-cols-1 content-start border-x border-rule max-[520px]:hidden min-[821px]:grid-cols-[1.25fr_1fr] min-[1024px]:grid-cols-[0.8fr_1.2fr_1fr]">
      <AboutColumn />

      <section
        aria-labelledby="index-writing"
        className="min-w-0 min-[821px]:border-r min-[821px]:border-rule"
      >
        <ColumnHeader id="index-writing" label="Writing" link={{ to: '/blog', label: './write' }} />
        <ul className="m-0 list-none p-0">
          {posts.map((post) => (
            <li key={post.slug}>
              <PostLink
                post={post}
                className={`${tableRowClass} grid-cols-[112px_minmax(0,1fr)]`}
              />
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="index-building"
        className="min-w-0 max-[820px]:mt-10 max-[820px]:border-t max-[820px]:border-rule"
      >
        <ColumnHeader
          id="index-building"
          label="Building"
          link={{ to: '/projects', label: './build' }}
        />
        <ul className="m-0 list-none p-0">
          {projects.map((project) => (
            <li key={project.title}>
              <ProjectLink
                project={project}
                className={`${tableRowClass} grid-cols-[18px_minmax(0,1fr)_auto]`}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

type MobileSectionProps = {
  label: string
  count: number
  open?: boolean
  allHref: '/blog' | '/projects'
  allLabel: string
  children: ReactNode
}

// Native <details> keeps the collapse working with no JavaScript.
function MobileSection({ label, count, open, allHref, allLabel, children }: MobileSectionProps) {
  return (
    <details open={open} className="group/section border-b border-rule">
      <summary className="flex h-14 cursor-pointer list-none items-center justify-between px-5 [&::-webkit-details-marker]:hidden">
        <span className="text-xs uppercase tracking-[0.2em]">
          {label} <span className={faintClass}>· {count}</span>
        </span>
        <span
          aria-hidden="true"
          className="text-xl leading-none text-accent transition-transform group-open/section:rotate-45 motion-reduce:transition-none"
        >
          +
        </span>
      </summary>
      <ul className="m-0 list-none p-0">{children}</ul>
      <Link
        to={allHref}
        className="flex min-h-12 items-center gap-2 border-t border-rule px-5 text-[13px] text-accent hover:underline hover:underline-offset-4"
      >
        {allLabel}
        <ArrowRight aria-hidden="true" size={16} />
      </Link>
    </details>
  )
}

function MobileIndex({
  posts,
  postCount,
  projects,
  projectCount,
}: {
  posts: BlogPost[]
  postCount: number
  projects: Project[]
  projectCount: number
}) {
  return (
    <div className="relative flex-1 min-[521px]:hidden">
      <MobileSection
        label="Writing"
        count={postCount}
        open
        allHref="/blog"
        allLabel="./write — all posts"
      >
        {posts.map((post) => (
          <li key={post.slug}>
            <PostLink post={post} className="flex flex-col gap-2 border-t border-rule px-5 py-4" />
          </li>
        ))}
      </MobileSection>
      <MobileSection
        label="Building"
        count={projectCount}
        allHref="/projects"
        allLabel="./build — all projects"
      >
        {projects.map((project) => (
          <li key={project.title}>
            <ProjectLink
              project={project}
              className="grid min-h-14 grid-cols-[18px_minmax(0,1fr)_auto] items-center border-t border-rule px-5"
            />
          </li>
        ))}
      </MobileSection>
    </div>
  )
}
