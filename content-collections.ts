import {
  createDefaultImport,
  defineCollection,
  defineConfig,
} from '@content-collections/core'
import readingTime from 'reading-time'
import * as v from 'valibot'
import { imageLqip } from './src/lib/image-lqip'
import {
  COVER_QUALITY,
  imageVariants,
  socialImageQuery,
  srcsetQuery,
  variantQuery,
} from './src/lib/image-variants'
import { extractHeadings } from './src/lib/post-headings'
import { descriptionFromContent, slugFromPath } from './src/lib/post-meta'
import { collectBlogLinkTargets } from './src/lib/link-screenshot-targets'
import { signLinkScreenshotUrls } from './src/lib/sign-link-screenshot'

const isoDate = v.pipe(v.string(), v.isoDate())

function directoryFromPath(path: string) {
  const parts = path.split('/')
  const fileName = parts.at(-1)

  if (!fileName) {
    throw new Error(`Unable to derive directory from path: ${path}`)
  }

  return parts.slice(0, -1).join('/')
}

function imageFilePath(postPath: string, imageFile: string) {
  if (imageFile.startsWith('./')) {
    const directory = directoryFromPath(postPath)
    return [directory, imageFile.slice(2)].filter(Boolean).join('/')
  }

  return imageFile
}

function imageImportPath(postPath: string, imageFile: string) {
  return `#content/blog/${imageFilePath(postPath, imageFile)}`
}

/** Display URL, srcset and blurred placeholder for one cover file. */
async function coverAssets(postPath: string, imageFile: string | undefined) {
  if (!imageFile) return null

  const filePath = `${process.cwd()}/content/blog/${imageFilePath(postPath, imageFile)}`
  const importPath = imageImportPath(postPath, imageFile)
  const { width, widths } = await imageVariants(filePath)

  return {
    url: createDefaultImport<string>(`${importPath}${variantQuery(widths.at(-1) ?? width, COVER_QUALITY)}`),
    srcSet: createDefaultImport<string>(`${importPath}${srcsetQuery(widths, COVER_QUALITY)}`),
    lqip: await imageLqip(filePath),
  }
}

function linkScreenshotUrlsFromContent(content: string) {
  return signLinkScreenshotUrls(collectBlogLinkTargets(content))
}

// Reading time in seconds, via the `reading-time` library (what
// remark-reading-time wraps). Computed here in the transform because the header
// estimate is post metadata, not part of the MDX render pipeline.
function readTimeSecondsFromContent(content: string) {
  return Math.round(readingTime(content).time / 1000)
}

const posts = defineCollection({
  name: 'posts',
  directory: 'content/blog',
  include: '**/*.mdx',
  schema: v.object({
    title: v.pipe(v.string(), v.nonEmpty()),
    description: v.optional(v.string()),
    publishedAt: v.optional(isoDate),
    date: v.optional(isoDate),
    tags: v.optional(v.array(v.string()), []),
    type: v.optional(v.picklist(['post', 'field-notes']), 'post'),
    discussionAtprotoUri: v.optional(v.pipe(v.string(), v.startsWith('at://'))),
    standardSiteUri: v.optional(v.pipe(v.string(), v.startsWith('at://'))),
    cover: v.optional(
      v.object({
        imageFile: v.string(),
        // Shown instead of imageFile in the dark theme. Social cards keep imageFile.
        darkImageFile: v.optional(v.string()),
      })
    ),
    content: v.string(),
  }),
  transform: async (post) => {
    const publishedAt = post.publishedAt ?? post.date

    if (!publishedAt) {
      throw new Error(`Missing publishedAt/date frontmatter for post: ${post._meta.filePath}`)
    }

    const cover = await coverAssets(post._meta.filePath, post.cover?.imageFile)
    const darkCover = await coverAssets(post._meta.filePath, post.cover?.darkImageFile)

    return {
      title: post.title,
      description: post.description ?? descriptionFromContent(post.content),
      publishedAt,
      tags: post.tags,
      type: post.type,
      discussionAtprotoUri: post.discussionAtprotoUri ?? null,
      standardSiteUri: post.standardSiteUri ?? null,
      slug: slugFromPath(post._meta.filePath),
      readTimeSeconds: readTimeSecondsFromContent(post.content),
      headings: await extractHeadings(post.content),
      linkScreenshotUrls: await linkScreenshotUrlsFromContent(post.content),
      coverImageUrl: cover?.url ?? null,
      coverImageSrcSet: cover?.srcSet ?? null,
      coverImageSocialUrl: post.cover
        ? createDefaultImport<string>(
            `${imageImportPath(post._meta.filePath, post.cover.imageFile)}${socialImageQuery()}`
          )
        : null,
      coverImageLqip: cover?.lqip ?? null,
      coverImageDarkUrl: darkCover?.url ?? null,
      coverImageDarkSrcSet: darkCover?.srcSet ?? null,
      coverImageDarkLqip: darkCover?.lqip ?? null,
      bodyPath: post._meta.filePath,
    }
  },
})

export default defineConfig({
  content: [posts],
})
