import { createFileRoute } from '@tanstack/react-router'
import { mobileNavClearance } from '../components/MobileNav'
import { LinkScreenshotProvider } from '../components/mdx/link-screenshot-context'
import { PageHero } from '../components/PageHero'
import { ProjectCard } from '../components/ProjectCard'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import { fontPreload } from '../lib/font-preload'
import { linkScreenshotUrls } from '../lib/link-screenshots.generated'
import { getProjects } from '../lib/projects'
import { canonicalLink, socialMeta } from '../lib/social-meta'

const projectsDescription = 'Tools, libraries, and side projects I have built.'

export const Route = createFileRoute('/projects')({
  head: () => ({
    meta: [
      { title: 'Projects — ndom91' },
      ...socialMeta({
        title: 'Projects — ndom91',
        description: projectsDescription,
        path: '/projects',
      }),
    ],
    links: [
      canonicalLink('/projects'),
      fontPreload('/clash-display-variable.woff2'),
      fontPreload('/PPNeueMontreal-Variable.woff2'),
      fontPreload('/the-future-regular.woff2'),
      fontPreload('/fonts/ibm-plex-mono-200.woff2'),
    ],
  }),
  component: Projects,
})

function Projects() {
  // Computed in-component (not via loader): blurbs may be React elements, which
  // are not serializable as loader data. The list is static, bundled build-time
  // data, so it is identical on server render and client hydration.
  const projects = getProjects()

  return (
    <div className={`flex min-h-dvh flex-col bg-paper font-body text-ink ${mobileNavClearance}`}>
      <SiteHeader />

      <PageHero
        title="build"
        description={projectsDescription}
        meta={[
          `${projects.length} projects`,
          `${projects.filter((project) => project.status === 'live').length} live`,
        ]}
        titleOffset={{ x: '-0.06em', y: '0.08em' }}
      />

      <div className="flex-1 px-6 py-8 sm:py-10">
        {projects.length === 0 ? (
          <div className="mx-auto max-w-7xl py-10">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">No projects yet</p>
          </div>
        ) : (
          <LinkScreenshotProvider urls={linkScreenshotUrls}>
            <div className="mx-auto grid max-w-7xl auto-rows-fr grid-cols-1 gap-px border border-rule bg-rule sm:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project.title}
                  className={`min-w-0 ${project.featured ? 'sm:col-span-2 xl:col-span-2' : ''}`}
                >
                  <ProjectCard project={project} />
                </div>
              ))}
            </div>
          </LinkScreenshotProvider>
        )}
      </div>

      <SiteFooter />
    </div>
  )
}
