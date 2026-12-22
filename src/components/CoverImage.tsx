import type { ImgHTMLAttributes } from 'react'
import type { PostListItem } from '../lib/blog'
import { ProgressiveImage } from './ProgressiveImage'

type CoverImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt'> & {
  post: PostListItem
}

/** A post's cover, or its light/dark pair when the post has a dark cover. */
export function CoverImage({ post, ...props }: CoverImageProps) {
  if (!post.coverImageUrl) return null

  const light = {
    src: post.coverImageUrl,
    srcSet: post.coverImageSrcSet ?? undefined,
    placeholderSrc: post.coverImageLqip,
  }

  if (!post.coverImageDarkUrl) return <ProgressiveImage {...props} {...light} alt="" />

  // Both are in the HTML because the theme is only known in the browser. Lazy
  // keeps the hidden one from downloading until the theme changes.
  return (
    <>
      <ProgressiveImage {...props} {...light} alt="" loading="lazy" onlyTheme="light" />
      <ProgressiveImage
        {...props}
        src={post.coverImageDarkUrl}
        srcSet={post.coverImageDarkSrcSet ?? undefined}
        placeholderSrc={post.coverImageDarkLqip}
        alt=""
        loading="lazy"
        onlyTheme="dark"
      />
    </>
  )
}
