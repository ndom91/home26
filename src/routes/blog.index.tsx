import { createFileRoute } from '@tanstack/react-router'
import { FeaturedPostCard } from '../components/FeaturedPostCard'
import { mobileNavClearance } from '../components/MobileNav'
import { PageHero } from '../components/PageHero'
import { PostCard } from '../components/PostCard'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import type { PostListItem } from '../lib/blog'
import { getPublishedPosts } from '../lib/blog'
import { fontPreload } from '../lib/font-preload'
import { canonicalLink, socialMeta } from '../lib/social-meta'
import {
  blogId,
  blogWebPageId,
  contentLicense,
  isoDateToUtcDateTime,
  personId,
  serializeJsonLd,
  siteLanguage,
  websiteId,
} from '../lib/structured-data'

const blogDescription =
  'Field notes, server rituals, UI experiments, and open-source side projects.'

export const Route = createFileRoute('/blog/')({
  loader: (): PostListItem[] => getPublishedPosts(),
  head: ({ loaderData }) => {
    const latestPost = loaderData?.[0]

    return {
      meta: [
        { title: 'Blog — ndom91' },
        ...socialMeta({ title: 'Blog — ndom91', description: blogDescription, path: '/blog' }),
      ],
      links: [
        canonicalLink('/blog'),
        fontPreload('/the-future-regular.woff2'),
        fontPreload('/fonts/ibm-plex-mono-200.woff2'),
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: serializeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'Blog',
            '@id': blogId,
            isPartOf: {
              '@id': websiteId,
            },
            mainEntityOfPage: {
              '@id': blogWebPageId,
            },
            name: "Nico's Blog",
            description: blogDescription,
            inLanguage: siteLanguage,
            dateModified: latestPost ? isoDateToUtcDateTime(latestPost.publishedAt) : undefined,
            publisher: {
              '@id': personId,
            },
            license: contentLicense,
          }),
        },
      ],
    }
  },
  component: BlogIndex,
})

function BlogIndex() {
  const posts = Route.useLoaderData()
  const [featuredPost, ...archivePosts] = posts

  return (
    <div className={`flex min-h-screen flex-col bg-blog-bg text-blog-text ${mobileNavClearance}`}>
      <SiteHeader />

      <PageHero
        title="write"
        description="Notes on software, self-hosting, and the projects I've built along the way."
        meta={[
          `${posts.length} posts`,
          posts.length
            ? `${posts.at(-1)?.publishedAt.slice(0, 4)} — ${posts[0].publishedAt.slice(0, 4)}`
            : '—',
        ]}
        titleOffset={{ x: '-0.12em', y: '0' }}
      />

      <div className="flex-1 px-6 py-8 sm:py-10">
        {posts.length === 0 ? (
          <div className="mx-auto max-w-7xl py-10">
            <p className="font-mono text-xs text-blog-empty">{'// no posts published yet'}</p>
          </div>
        ) : (
          <div className="mx-auto max-w-7xl">
            {featuredPost ? <FeaturedPostCard post={featuredPost} /> : null}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {archivePosts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          </div>
        )}
      </div>

      <SiteFooter variant="blog" />
    </div>
  )
}
