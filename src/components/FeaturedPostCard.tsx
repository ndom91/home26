import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { longestWordEm, type PostListItem } from '../lib/blog'
import { pointerSweepHandlers, pointerSweepOverlayClass } from '../lib/pointer-sweep'
import { PostCardMeta } from './PostCardMeta'
import { PostCover, postCardShellClass } from './PostCover'

export function FeaturedPostCard({ post }: { post: PostListItem }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      aria-label={post.title}
      className={`${postCardShellClass} mb-5 grid lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]`}
      {...pointerSweepHandlers}
    >
      <div aria-hidden="true" className={pointerSweepOverlayClass} />
      <div className="@container relative z-1 flex min-w-0 flex-col p-5 sm:p-7">
        <div>
          <p className="font-mono mb-5 text-xs uppercase tracking-widest text-blog-muted">LATEST</p>
          <h2
            className="text-balance font-heading text-[min(2.5rem,calc(100cqi/var(--title-fit-em)))] font-extrabold uppercase leading-[1] tracking-[-0.01em] text-blog-text transition-colors group-hover:text-blog-accent wrap-break-word"
            style={{ '--title-fit-em': longestWordEm(post.title) } as CSSProperties}
          >
            {post.title}
          </h2>
          <p className="mt-5 max-w-2xl text-pretty font-reading text-base leading-7 text-blog-description">
            {post.description}
          </p>
        </div>
        <div className="mt-8">
          <PostCardMeta post={post} />
        </div>
      </div>
      <PostCover
        post={post}
        className="relative z-1 mb-px flex flex-col overflow-hidden border-t border-blog-rule *:flex-1 lg:mt-px lg:border-l lg:border-t-0 lg:[&>.progressive-image]:absolute! lg:[&>.progressive-image]:inset-0 lg:[&>.progressive-image]:h-full lg:[&>img]:absolute lg:[&>img]:inset-0"
        imageClassName="image-outline h-full min-h-72 w-full scale-[1.01] object-cover transition-transform duration-400 ease-smooth-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        sizes="(min-width: 64rem) 50vw, 100vw"
        fetchPriority="high"
      />
    </Link>
  )
}
