import { type PostListItem, readTimeLabel } from '../lib/blog'
import { Tag } from './Tag'

export function PostCardMeta({
  post,
  showTags = true,
}: {
  post: PostListItem
  showTags?: boolean
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <time
        dateTime={post.publishedAt}
        className="font-mono text-xs tabular-nums uppercase tracking-widest text-blog-muted transition-colors group-hover:text-blog-accent"
      >
        {post.publishedAt}
      </time>
      {showTags && <PostCardTags post={post} />}
      <span className="font-mono ml-auto whitespace-nowrap text-xs tabular-nums uppercase tracking-widest text-blog-muted transition-colors group-hover:text-blog-accent">
        {readTimeLabel(post.readTimeSeconds)}
      </span>
    </div>
  )
}

export function PostCardTags({ post }: { post: PostListItem }) {
  return post.tags.slice(0, 2).map((tag) => <Tag key={tag}>{tag}</Tag>)
}
