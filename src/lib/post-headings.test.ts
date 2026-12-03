import { describe, expect, it } from 'vitest'
import { extractHeadings } from './post-headings'

// Ids must match rehype-slug's output in the MDX pipeline; the TOC links to them.
describe('extractHeadings', () => {
  it('dedupes repeated headings and ignores callout markup', async () => {
    const content = [
      '## Setup',
      '> [!NOTE]',
      '> Read this first.',
      '### Install',
      '## Setup',
      '### Install',
      '# Not in the TOC',
    ].join('\n\n')

    expect(await extractHeadings(content)).toEqual([
      { id: 'setup', text: 'Setup', level: 2 },
      { id: 'install', text: 'Install', level: 3 },
      { id: 'setup-1', text: 'Setup', level: 2 },
      { id: 'install-1', text: 'Install', level: 3 },
    ])
  })
})
