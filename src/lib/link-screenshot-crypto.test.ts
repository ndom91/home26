import { describe, expect, it } from 'vitest'
import { normalizeLinkScreenshotTarget } from './link-screenshot'
import { getCacheKey, signLinkScreenshotUrl, timingSafeEqual } from './link-screenshot-crypto'

const KEY = 'test-signing-key'
const TARGET = 'https://example.com/path?x=1'

// Pinned so any change to the signing or cache-key format fails loudly: it would
// invalidate every build-time signature and cached R2 screenshot.
describe('link screenshot crypto contract', () => {
  it('signs a URL to a stable signature', async () => {
    expect(await signLinkScreenshotUrl(KEY, TARGET)).toBe(
      'u970jnuH6vEMbem1HpWH9H4b1qgr-01L3wWA23wFq1g'
    )
  })

  it('derives a stable cache key', async () => {
    expect(await getCacheKey(TARGET)).toBe(
      'link-screenshots/v2/69LqZwKj1pcnXvnq-gLo4j5UiYXZDMo31DQvuPXCuwE.png'
    )
  })
})

describe('timingSafeEqual', () => {
  it('compares equal, unequal, and different-length strings', () => {
    expect(timingSafeEqual('abc', 'abc')).toBe(true)
    expect(timingSafeEqual('abc', 'abd')).toBe(false)
    expect(timingSafeEqual('abc', 'abcd')).toBe(false)
    expect(timingSafeEqual('', '')).toBe(true)
  })
})

describe('normalizeLinkScreenshotTarget', () => {
  // The API route re-normalizes the signed query param, so this must be a fixed point.
  it('is idempotent', () => {
    for (const input of ['HTTPS://Example.COM/path?x=1#section', 'https://example.com', TARGET]) {
      const once = normalizeLinkScreenshotTarget(input)
      expect(once).not.toBeNull()
      expect(normalizeLinkScreenshotTarget(once as string)).toBe(once)
    }
  })
})
