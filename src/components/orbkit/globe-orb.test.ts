import { describe, expect, it } from 'vitest'
import { LIGHT_ANCHOR, LUM_ANCHOR, MAIN_ANCHOR } from './globe-orb'
import { shdr14Orb } from './shdr-14'

describe('globeOrb', () => {
  it('patches anchors that still exist in the SHDR-14 shader', () => {
    for (const anchor of [MAIN_ANCHOR, LIGHT_ANCHOR, LUM_ANCHOR]) {
      expect(shdr14Orb.frag).toContain(anchor)
    }
  })
})
