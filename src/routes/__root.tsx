import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { SiteHeader } from '../components/SiteHeader'
import { fontPreload } from '../lib/font-preload'
import { siteDescription, siteName, socialMeta } from '../lib/social-meta'
import { personId, serializeJsonLd, siteLanguage, siteUrl, websiteId } from '../lib/structured-data'
import appCss from '../styles.css?url'

const websiteStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: siteUrl,
      name: 'ndom91',
      alternateName: ['ndo.dev', 'ndom91', '.domino'],
      description:
        "Nico's personal site and technical blog, a Berlin-based software engineer building web tools, developer systems, and open-source side projects.",
      inLanguage: siteLanguage,
      publisher: {
        '@id': personId,
      },
      image: {
        '@type': 'ImageObject',
        '@id': `${siteUrl}#website-image`,
        url: 'https://ndo.dev/web-app-manifest-512x512.png',
        caption: 'ndo.dev logo',
      },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${siteUrl}#webpage`,
      url: siteUrl,
      isPartOf: {
        '@id': websiteId,
      },
      name: 'About Nico',
      inLanguage: siteLanguage,
      dateCreated: '2026-05-10T14:40:15.000Z',
      dateModified: '2026-06-15T17:58:06.000Z',
      mainEntity: {
        '@type': 'Person',
        '@id': personId,
        name: 'Nico',
        alternateName: ['ndom91', '.domino'],
        url: siteUrl,
        jobTitle: 'Software Engineer',
        sameAs: ['https://github.com/ndom91'],
      },
    },
  ],
} as const

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        name: 'color-scheme',
        content: 'light dark',
      },
      {
        title: siteName,
      },
      ...socialMeta({ title: siteName, description: siteDescription, path: '/' }),
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { rel: 'alternate icon', href: '/favicon.ico' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
      { rel: 'manifest', href: '/manifest.json' },
      // Route-specific fonts are preloaded from their own routes' head().
      fontPreload('/fonts/ibm-plex-mono-400.woff2'),
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: serializeJsonLd(websiteStructuredData),
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `
{
  // Always resolve a theme before first paint: CSS only styles data-theme.
  let theme = null;
  try { theme = localStorage.getItem('theme'); } catch {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
}
`,
          }}
        />
        {import.meta.env.PROD ? (
          <script
            src="https://stats.ndo.dev/api/script.js"
            data-site-id="1"
            defer
            fetchPriority="low"
          />
        ) : null}
      </head>
      <body>
        {/* Shared by every page (404 included) and kept mounted so the rail underline can slide. */}
        <SiteHeader />
        {children}
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{
              position: 'bottom-right',
            }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}
