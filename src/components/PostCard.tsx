import { Link } from '@tanstack/react-router'
import type { PostListItem } from '../lib/blog'
import { pointerSweepHandlers, pointerSweepOverlayClass } from '../lib/pointer-sweep'
import { PostCardMeta, PostCardTags } from './PostCardMeta'
import { PostCover, postCardShellClass } from './PostCover'

export function PostCard({ post, eager = false }: { post: PostListItem; eager?: boolean }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      aria-label={post.title}
      className={`${postCardShellClass} flex h-full flex-col`}
      {...pointerSweepHandlers}
    >
      <div aria-hidden="true" className={pointerSweepOverlayClass} />
      <PostCover
        post={post}
        className="relative z-1 overflow-hidden border-b border-blog-rule"
        imageClassName="aspect-4/3 w-full object-cover transition-transform duration-400 ease-smooth-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        sizes="(min-width: 96rem) 25vw, (min-width: 80rem) 33vw, (min-width: 40rem) 50vw, 100vw"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <div className="relative z-1 flex flex-1 flex-col p-4">
        <PostCardMeta post={post} showTags={false} />
        <h2 className="mt-4 text-balance font-heading font-semibold text-[1.55rem] tracking-[-0.005em] leading-[1.05] text-blog-text transition-colors group-hover:text-blog-accent">
          {post.title}
        </h2>
        <p className="mt-3 mb-5 text-pretty font-reading text-sm leading-6 text-blog-description">
          {post.description}
        </p>
        <div className="mt-auto">
          {post.tags.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              <PostCardTags post={post} />
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
