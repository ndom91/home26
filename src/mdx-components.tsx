import type {
  AnchorHTMLAttributes,
  ComponentPropsWithoutRef,
  ComponentType,
  ImgHTMLAttributes,
} from 'react'
import { createContext, useContext } from 'react'
import Zoom from 'react-medium-image-zoom'
import { CodeFigure } from './components/mdx/code-block'
import { MermaidFigure } from './components/mdx/mermaid'
import { ScreenshotLink } from './components/mdx/screenshot-link'
import { ProgressiveImage } from './components/ProgressiveImage'
import { normalizeLinkScreenshotTarget } from './lib/link-screenshot'

type MDXComponent = ComponentType<Record<string, unknown>> | keyof React.JSX.IntrinsicElements
type MDXComponents = Record<string, MDXComponent>
type MdxImageProps = ImgHTMLAttributes<HTMLImageElement> & { dataLqip?: string }

const ImageZoomDisabledContext = createContext(false)
const ImageCaptionHandledContext = createContext(false)

export const mdxComponents: MDXComponents = {
  a: MdxAnchor as unknown as MDXComponent,
  figure: MdxFigure as unknown as MDXComponent,
  img: MdxImage as unknown as MDXComponent,
  MermaidFigure: MermaidFigure as unknown as MDXComponent,
  ScreenshotLink: ScreenshotLink as unknown as MDXComponent,
  table: MdxTable as unknown as MDXComponent,
}

function MdxImage({ alt = '', className, dataLqip: placeholderSrc, ...props }: MdxImageProps) {
  const isZoomDisabled = useContext(ImageZoomDisabledContext)
  const isCaptionHandled = useContext(ImageCaptionHandledContext)
  const imageClassName = ['mdx-zoom-image', className].filter(Boolean).join(' ')

  const image = isZoomDisabled ? (
    <ProgressiveImage
      alt={alt}
      className={imageClassName}
      placeholderSrc={placeholderSrc}
      {...props}
    />
  ) : (
    <Zoom
      a11yNameButtonUnzoom="Close expanded image"
      a11yNameButtonZoom="Expand image"
      classDialog="mdx-image-zoom-dialog"
      wrapElement="span"
      // The inline image picks a column-sized srcset candidate; zoom to the
      // largest variant (`src`) instead so the expanded view stays sharp.
      zoomImg={props.src ? { src: props.src, sizes: undefined, srcSet: undefined } : undefined}
      zoomMargin={24}
    >
      <ProgressiveImage
        alt={alt}
        className={imageClassName}
        placeholderSrc={placeholderSrc}
        {...props}
      />
    </Zoom>
  )

  if (!alt || isCaptionHandled) {
    return image
  }

  return (
    <figure className="mdx-image-figure">
      {image}
      <figcaption className="mdx-image-caption">{alt}</figcaption>
    </figure>
  )
}

// Scroll wide tables in place instead of widening the whole page on mobile.
function MdxTable(props: ComponentPropsWithoutRef<'table'>) {
  return (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
  )
}

function MdxFigure({ children, className, ...props }: ComponentPropsWithoutRef<'figure'>) {
  if (className?.split(' ').includes('mdx-image-figure')) {
    return (
      <ImageCaptionHandledContext.Provider value={true}>
        <figure className={className} {...props}>
          {children}
        </figure>
      </ImageCaptionHandledContext.Provider>
    )
  }

  return (
    <CodeFigure className={className} {...props}>
      {children}
    </CodeFigure>
  )
}

function MdxAnchor({ children, href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href && normalizeLinkScreenshotTarget(href)) {
    return (
      <ScreenshotLink url={href}>
        <ImageZoomDisabledContext.Provider value={true}>
          {children}
        </ImageZoomDisabledContext.Provider>
      </ScreenshotLink>
    )
  }

  return (
    <a href={href} {...props}>
      <ImageZoomDisabledContext.Provider value={true}>{children}</ImageZoomDisabledContext.Provider>
    </a>
  )
}
