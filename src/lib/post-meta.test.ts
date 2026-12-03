import { describe, expect, it } from 'vitest'
import { descriptionFromContent, slugFromPath } from './post-meta'

describe('descriptionFromContent', () => {
  it('skips a leading blockquote note', () => {
    const content = '> Update: this post is outdated.\n\nThe actual first paragraph.'
    expect(descriptionFromContent(content)).toBe('The actual first paragraph.')
  })

  it('keeps link text and drops the URL', () => {
    expect(descriptionFromContent('I use [llama-swap](https://example.com) daily.')).toBe(
      'I use llama-swap daily.'
    )
  })

  it('keeps underscores inside snake_case words', () => {
    expect(descriptionFromContent('Running headless_protonbridge in a container.')).toBe(
      'Running headless_protonbridge in a container.'
    )
  })

  it('falls back when there is no prose paragraph', () => {
    expect(descriptionFromContent("import X from './x'\n\n# Title\n\n<Component />")).toBe(
      'Notes from the archive.'
    )
  })
})

describe('slugFromPath', () => {
  it('uses the directory name for index.mdx and the file name otherwise', () => {
    expect(slugFromPath('macbook/index.mdx')).toBe('macbook')
    expect(slugFromPath('hello-mdx.mdx')).toBe('hello-mdx')
  })
})
