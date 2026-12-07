import type {
  AnchorHTMLAttributes,
  ComponentPropsWithoutRef,
  ComponentType,
  ImgHTMLAttributes,
} from 'react'
import { createContext, useContext } from 'react'
import Zoom from 'react-medium-image-zoom'
import { BleOnboardingDiagram } from './components/mdx/ble-onboarding-diagram'
import { CodeFigure } from './components/mdx/code-block'
import { EpaperRefreshDiagram } from './components/mdx/epaper-refresh-diagram'
import { MatterCommissioningDiagram } from './components/mdx/matter-commissioning-diagram'
import { MatterStackDiagram } from './components/mdx/matter-stack-diagram'
import { MermaidFigure } from './components/mdx/mermaid'
import { MixedMessageDiagram } from './components/mdx/mixed-message-diagram'
import { ScreenshotLink } from './components/mdx/screenshot-link'
import { SshHandshakeDiagram } from './components/mdx/ssh-handshake-diagram'
import { SshResultsDiagram } from './components/mdx/ssh-results-diagram'
import { TailscaleExitDiagram } from './components/mdx/tailscale-exit-diagram'
import { ThreadVlanDiagram } from './components/mdx/thread-vlan-diagram'
import { TranslationPipelineDiagram } from './components/mdx/translation-pipeline-diagram'
import { VoiceTimerMirrorDiagram } from './components/mdx/voice-timer-mirror-diagram'
import { ProgressiveImage } from './components/ProgressiveImage'
import { normalizeLinkScreenshotTarget } from './lib/link-screenshot'

type MDXComponent = ComponentType<Record<string, unknown>> | keyof React.JSX.IntrinsicElements
type MDXComponents = Record<string, MDXComponent>
type MdxImageProps = ImgHTMLAttributes<HTMLImageElement> & { dataLqip?: string }

const ImageZoomDisabledContext = createContext(false)

export const mdxComponents: MDXComponents = {
  a: MdxAnchor as unknown as MDXComponent,
  BleOnboardingDiagram: BleOnboardingDiagram as unknown as MDXComponent,
  EpaperRefreshDiagram: EpaperRefreshDiagram as unknown as MDXComponent,
  figure: CodeFigure as unknown as MDXComponent,
  img: MdxImage as unknown as MDXComponent,
  MatterCommissioningDiagram: MatterCommissioningDiagram as unknown as MDXComponent,
  MatterStackDiagram: MatterStackDiagram as unknown as MDXComponent,
  MermaidFigure: MermaidFigure as unknown as MDXComponent,
  MixedMessageDiagram: MixedMessageDiagram as unknown as MDXComponent,
  ScreenshotLink: ScreenshotLink as unknown as MDXComponent,
  SshHandshakeDiagram: SshHandshakeDiagram as unknown as MDXComponent,
  SshResultsDiagram: SshResultsDiagram as unknown as MDXComponent,
  TailscaleExitDiagram: TailscaleExitDiagram as unknown as MDXComponent,
  VoiceTimerMirrorDiagram: VoiceTimerMirrorDiagram as unknown as MDXComponent,
  table: MdxTable as unknown as MDXComponent,
  ThreadVlanDiagram: ThreadVlanDiagram as unknown as MDXComponent,
  TranslationPipelineDiagram: TranslationPipelineDiagram as unknown as MDXComponent,
}

function MdxImage({ alt = '', className, dataLqip: placeholderSrc, ...props }: MdxImageProps) {
  const isZoomDisabled = useContext(ImageZoomDisabledContext)
  const imageClassName = ['mdx-zoom-image', className].filter(Boolean).join(' ')

  return isZoomDisabled ? (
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
}

// Scroll wide tables in place instead of widening the whole page on mobile.
function MdxTable(props: ComponentPropsWithoutRef<'table'>) {
  return (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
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
