import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { type CSSProperties, Suspense, useRef } from 'react'
import { BlueskyComments } from '../components/BlueskyComments'
import { mobileNavClearance } from '../components/MobileNav'
import { LinkScreenshotProvider } from '../components/mdx/link-screenshot-context'
import { PostShare } from '../components/PostShare'
import { ProgressiveImage } from '../components/ProgressiveImage'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import { TableOfContents } from '../components/TableOfContents'
import type { BlogPost as BlogPostType } from '../lib/blog'
import { getPublishedPosts, longestWordEm } from '../lib/blog'
import { getPostBody, preloadPostBody } from '../lib/post-body'
import { canonicalLink, SOCIAL_IMAGE, socialMeta } from '../lib/social-meta'
import {
  absoluteSiteUrl,
  blogId,
  blogUrl,
  contentLicense,
  isoDateToUtcDateTime,
  personId,
  serializeJsonLd,
  siteLanguage,
} from '../lib/structured-data'
import { mdxComponents } from '../mdx-components'

type ArticleNavPost = Pick<BlogPostType, 'description' | 'publishedAt' | 'slug' | 'title'>
type PostLoaderData = BlogPostType & {
  nextPost: ArticleNavPost | null
  previousPost: ArticleNavPost | null
}

function formatReadTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return minutes > 0 ? `${minutes}m ${remainder}s` : `${remainder}s`
}

function toArticleNavPost(post: BlogPostType): ArticleNavPost {
  return {
    description: post.description,
    publishedAt: post.publishedAt,
    slug: post.slug,
    title: post.title,
  }
}

export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params }): Promise<PostLoaderData> => {
    const posts = getPublishedPosts()
    const postIndex = posts.findIndex((post) => post.slug === params.slug)
    const post = posts[postIndex]

    if (!post) {
      throw notFound()
    }

    await preloadPostBody(post.bodyPath)

    return {
      ...post,
      nextPost: posts[postIndex + 1] ? toArticleNavPost(posts[postIndex + 1]) : null,
      previousPost: posts[postIndex - 1] ? toArticleNavPost(posts[postIndex - 1]) : null,
    }
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — ndom91` },
          ...socialMeta({
            title: loaderData.title,
            description: loaderData.description,
            path: `/blog/${loaderData.slug}`,
            type: 'article',
            publishedAt: loaderData.publishedAt,
            image: loaderData.coverImageSocialUrl
              ? {
                  url: loaderData.coverImageSocialUrl,
                  ...SOCIAL_IMAGE,
                  alt: loaderData.title,
                  type: 'image/jpeg',
                }
              : undefined,
          }),
        ]
      : [],
    links: loaderData
      ? [
          canonicalLink(`/blog/${loaderData.slug}`),
          ...(loaderData.standardSiteUri
            ? [{ rel: 'site.standard.document', href: loaderData.standardSiteUri }]
            : []),
        ]
      : [],
    scripts: loaderData
      ? [
          {
            type: 'application/ld+json',
            children: serializeJsonLd({
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              '@id': `${blogUrl}/${loaderData.slug}#blogposting`,
              url: `${blogUrl}/${loaderData.slug}`,
              mainEntityOfPage: {
                '@id': `${blogUrl}/${loaderData.slug}#webpage`,
              },
              isPartOf: {
                '@id': blogId,
              },
              headline: loaderData.title,
              description: loaderData.description,
              articleSection: loaderData.tags[0],
              keywords: loaderData.tags.join(', '),
              inLanguage: siteLanguage,
              datePublished: isoDateToUtcDateTime(loaderData.publishedAt),
              dateModified: isoDateToUtcDateTime(loaderData.publishedAt),
              author: {
                '@id': personId,
              },
              publisher: {
                '@id': personId,
              },
              image: loaderData.coverImageUrl
                ? {
                    '@type': 'ImageObject',
                    '@id': `${blogUrl}/${loaderData.slug}#blogposting-image`,
                    url: absoluteSiteUrl(loaderData.coverImageUrl),
                  }
                : undefined,
              license: contentLicense,
            }),
          },
        ]
      : [],
  }),
  component: BlogPost,
})

function BlogPost() {
  const meta = Route.useLoaderData()
  const articleRef = useRef<HTMLElement>(null)
  const PostBody = getPostBody(meta.bodyPath)
  const readTime = formatReadTime(meta.readTimeSeconds)
  const postUrl = `${blogUrl}/${meta.slug}`

  return (
    <div className={`flex min-h-screen flex-col bg-blog-bg text-blog-text ${mobileNavClearance}`}>
      <SiteHeader />

      <header className="relative isolate overflow-hidden border-b border-blog-rule bg-[radial-gradient(circle_at_18%_8%,color-mix(in_oklab,var(--color-blog-accent)_20%,transparent),transparent_32%),radial-gradient(circle_at_82%_18%,color-mix(in_oklab,var(--color-blog-accent)_12%,transparent),transparent_28%),linear-gradient(135deg,color-mix(in_oklab,var(--color-blog-accent)_12%,transparent),transparent_48%)] px-5 pb-8 sm:px-6 sm:py-12 lg:py-16">
        <div
          className="pointer-events-none absolute inset-0 bg-(image:--grit-image) bg-size-[220px_220px] bg-repeat opacity-[0.05] mix-blend-overlay"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl">
          <div className="flex h-14 items-center sm:block sm:h-auto">
            <Link
              to="/blog"
              aria-label="Writing"
              className="font-mono relative inline-flex items-center gap-2 text-xs uppercase tracking-widest text-blog-muted transition-colors before:absolute before:inset-x-[-0.35rem] before:inset-y-[-0.75rem] before:content-[''] hover:text-blog-accent focus-visible:outline-2! focus-visible:outline-blog-accent! focus-visible:outline-offset-2!"
            >
              <span className="contents max-[520px]:hidden">
                <ArrowLeft aria-hidden="true" size={16} />
                WRITING
              </span>
              {/* Phones have no top nav, so the back link doubles as the section marker. */}
              <span className="text-sm normal-case tracking-normal min-[521px]:hidden">
                <span className="text-blog-faint">./</span>
                <span className="text-blog-accent">write</span>
              </span>
            </Link>
          </div>
          <div
            className={`grid gap-7 sm:mt-8 ${
              meta.coverImageUrl
                ? 'lg:grid-cols-[minmax(22rem,0.95fr)_minmax(0,0.75fr)] lg:items-center lg:gap-10'
                : 'mx-auto max-w-5xl lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-start'
            }`}
          >
            <div className="@container min-w-0 lg:pb-3 space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.34em] text-blog-faint mb-3">
                {meta.type === 'field-notes' ? 'Field Note' : 'Article'} /{' '}
                {meta.publishedAt.slice(0, 4)}
              </p>
              <h1
                className="max-w-4xl text-balance font-heading text-[min(clamp(2.25rem,3.6vw,4rem),calc(100cqi/var(--title-fit-em)))] font-extrabold uppercase leading-[1] tracking-[-0.01em] text-blog-text wrap-break-word"
                style={{ '--title-fit-em': longestWordEm(meta.title) } as CSSProperties}
              >
                {meta.title}
              </h1>
              <p className="mt-5 max-w-xl text-pretty font-reading text-base leading-7 text-blog-description sm:text-md sm:leading-8">
                {meta.description}
              </p>
              <div className="mt-7 space-y-1.5 border-l border-blog-rule pl-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-blog-faint">
                    Published
                  </span>
                  <time
                    dateTime={meta.publishedAt}
                    className="font-mono text-xs tabular-nums uppercase tracking-widest text-blog-muted"
                  >
                    {meta.publishedAt}
                  </time>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-blog-faint">
                    Read time
                  </span>
                  <span className="font-mono text-xs tabular-nums tracking-widest text-blog-muted">
                    {formatReadTime(meta.readTimeSeconds)}
                  </span>
                </div>
                {meta.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    {meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono border border-blog-rule bg-blog-panel px-2 py-0.5 text-xs uppercase tracking-widest text-blog-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {meta.coverImageUrl ? (
              <figure className="relative order-first -mx-5 sm:mx-0 lg:order-none lg:rotate-[-1.4deg]">
                <div
                  className="pointer-events-none absolute -inset-4 hidden border border-blog-rule bg-blog-panel/55 dark:bg-ink lg:block"
                  aria-hidden="true"
                />
                <div className="relative overflow-hidden border-y border-blog-rule bg-blog-panel shadow-[0_1.5rem_4rem_color-mix(in_oklab,var(--color-blog-accent)_18%,transparent)] sm:border">
                  <ProgressiveImage
                    src={meta.coverImageUrl}
                    srcSet={meta.coverImageSrcSet ?? undefined}
                    sizes="(min-width: 64rem) 50vw, 100vw"
                    placeholderSrc={meta.coverImageLqip}
                    alt=""
                    width="1448"
                    height="1086"
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    className="image-outline aspect-[4/3] w-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,transparent_58%,color-mix(in_oklab,var(--color-blog-accent)_22%,transparent)),linear-gradient(0deg,rgb(0_0_0/0.14),transparent_34%)] mix-blend-multiply dark:mix-blend-screen"
                    aria-hidden="true"
                  />
                </div>
              </figure>
            ) : null}
          </div>
        </div>
      </header>

      <div className="flex-1 px-6">
        <div className="mx-auto max-w-7xl min-[1100px]:grid min-[1100px]:grid-cols-[340px_minmax(0,1fr)] min-[1100px]:gap-x-[72px]">
          <aside className="sticky top-0 hidden h-dvh min-h-0 -translate-x-[clamp(0rem,calc((100vw_-_80rem)/2_-_3rem),8rem)] flex-col justify-between gap-[clamp(16px,5dvh,40px)] py-[clamp(16px,5dvh,40px)] min-[1100px]:flex">
            <div className="flex min-h-0 flex-col gap-[clamp(12px,3dvh,24px)]">
              <div className="shrink-0">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 py-2 font-mono text-xs uppercase tracking-widest text-blog-muted transition-colors hover:text-blog-accent focus-visible:outline-2 focus-visible:outline-blog-accent motion-reduce:transition-none"
                >
                  <ArrowLeft aria-hidden="true" size={16} />
                  WRITING
                </Link>
                <p className="mt-2 max-w-[300px] wrap-break-word font-heading text-[1.3rem] font-semibold leading-[1.15] text-blog-text">
                  {meta.title}
                </p>
              </div>
              <TableOfContents
                key={meta.slug}
                headings={meta.headings}
                containerRef={articleRef}
                readTime={readTime}
              />
            </div>
            <PostShare key={meta.slug} title={meta.title} url={postUrl} />
          </aside>
          <div className="min-w-0 pt-12 sm:pt-16">
            {meta.headings.length > 0 ? (
              <details className="mx-auto mb-10 max-w-[680px] border-y border-blog-rule min-[1100px]:hidden">
                <summary className="cursor-pointer py-4 font-mono text-sm uppercase tracking-widest text-blog-muted marker:text-blog-accent focus-visible:outline-2 focus-visible:outline-blog-accent">
                  On this page
                </summary>
                <TableOfContents
                  key={meta.slug}
                  headings={meta.headings}
                  containerRef={articleRef}
                  readTime={readTime}
                  mobile
                  className="pb-5"
                />
              </details>
            ) : null}
            <article
              id="article-introduction"
              ref={articleRef}
              className="prose mx-auto max-w-[680px] font-reading min-[1100px]:ml-0"
            >
              <LinkScreenshotProvider urls={meta.linkScreenshotUrls}>
                <Suspense>
                  <PostBody components={mdxComponents} />
                </Suspense>
              </LinkScreenshotProvider>
            </article>
            <PostShare
              key={`mobile-${meta.slug}`}
              title={meta.title}
              url={postUrl}
              className="mx-auto mt-12 max-w-[680px] border-t border-blog-rule pt-6 min-[1100px]:hidden"
            />
          </div>
        </div>
        <div className="mx-auto max-w-7xl pb-12 sm:pb-16">
          <div className="min-w-0 min-[1100px]:ml-[412px]">
            <ArticleNavigation nextPost={meta.nextPost} previousPost={meta.previousPost} />
            {meta.discussionAtprotoUri ? (
              <BlueskyComments discussionAtprotoUri={meta.discussionAtprotoUri} />
            ) : null}
          </div>
        </div>
      </div>

      <SiteFooter variant="blog" />
    </div>
  )
}

function ArticleNavigation({
  nextPost,
  previousPost,
}: {
  nextPost: ArticleNavPost | null
  previousPost: ArticleNavPost | null
}) {
  if (!nextPost && !previousPost) {
    return null
  }

  return (
    <nav
      aria-label="Article navigation"
      className="mx-auto mt-14 grid max-w-5xl gap-px overflow-hidden border border-blog-rule bg-blog-rule sm:grid-cols-2"
    >
      {previousPost ? (
        <ArticleNavLink direction="previous" post={previousPost} />
      ) : (
        <div className="hidden bg-blog-bg sm:block" aria-hidden="true" />
      )}
      {nextPost ? (
        <ArticleNavLink direction="next" post={nextPost} />
      ) : (
        <div className="hidden bg-blog-bg sm:block" aria-hidden="true" />
      )}
    </nav>
  )
}

function ArticleNavLink({
  direction,
  post,
}: {
  direction: 'next' | 'previous'
  post: ArticleNavPost
}) {
  const isNext = direction === 'next'

  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className={`group flex min-h-48 flex-col justify-between bg-blog-panel p-5 transition-[background-color,scale] hover:bg-blog-hover active:scale-[0.96] motion-reduce:transition-none sm:p-6 ${
        isNext ? 'text-right' : ''
      }`}
    >
      <div>
        <p className="font-mono mb-4 text-xs uppercase tracking-widest text-blog-faint transition-colors group-hover:text-blog-accent">
          {isNext ? 'Next article' : 'Prev article'}
        </p>
        <h2 className="text-balance font-heading text-lg font-extrabold uppercase leading-[1] text-blog-text transition-colors group-hover:text-blog-accent sm:text-2xl">
          {post.title}
        </h2>
        <p className="mt-4 line-clamp-2 text-pretty font-reading text-sm leading-6 text-blog-description">
          {post.description}
        </p>
      </div>
      <div
        className={`font-mono mt-6 flex items-center gap-3 text-xs uppercase tracking-widest text-blog-muted transition-colors group-hover:text-blog-accent ${
          isNext ? 'justify-end' : ''
        }`}
      >
        {!isNext ? (
          <span className="transition-transform group-hover:-translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
            <ArrowLeft aria-hidden="true" size={16} />
          </span>
        ) : null}
        <time dateTime={post.publishedAt} className="tabular-nums">
          {post.publishedAt}
        </time>
        {isNext ? (
          <span className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
            <ArrowRight aria-hidden="true" size={16} />
          </span>
        ) : null}
      </div>
    </Link>
  )
}
