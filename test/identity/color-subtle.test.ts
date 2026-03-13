import { describe, it, expect } from 'vitest'
import {
  generateSubtleBg,
  hexToHsl,
  colorDistance,
} from '../../src/identity/color-subtle.js'
import { contrastRatio, bestForeground } from '../../src/identity/color-contrast.js'

const DEFAULT_DARK_BG = '#1e1e1e'

describe('hexToHsl', () => {
  it('converts black', () => {
    const [h, s, l] = hexToHsl('#000000')
    expect(s).toBe(0)
    expect(l).toBe(0)
    expect(h).toBe(0)
  })

  it('converts white', () => {
    const [, , l] = hexToHsl('#ffffff')
    expect(l).toBe(100)
  })

  it('converts a neutral dark gray', () => {
    const [, s, l] = hexToHsl('#1e1e1e')
    expect(s).toBe(0)
    expect(l).toBeCloseTo(11.8, 0)
  })
})

describe('generateSubtleBg', () => {
  it('returns valid hex', () => {
    expect(generateSubtleBg(0, DEFAULT_DARK_BG)).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('stays close to base color (distance < 25)', () => {
    for (let i = 0; i < 20; i++) {
      const subtle = generateSubtleBg(i, DEFAULT_DARK_BG)
      const dist = colorDistance(subtle, DEFAULT_DARK_BG)
      expect(dist, `index=${i} color=${subtle}`).toBeLessThan(25)
    }
  })

  it('is distinguishable from base (distance > 3)', () => {
    for (let i = 0; i < 20; i++) {
      const subtle = generateSubtleBg(i, DEFAULT_DARK_BG)
      const dist = colorDistance(subtle, DEFAULT_DARK_BG)
      expect(dist, `index=${i} color=${subtle}`).toBeGreaterThan(3)
    }
  })

  it('generates mostly different colors for different indices', () => {
    const colors = new Set(
      Array.from({ length: 8 }, (_, i) => generateSubtleBg(i, DEFAULT_DARK_BG)),
    )
    // Neutral base (0% saturation) may produce some similar colors
    expect(colors.size).toBeGreaterThanOrEqual(4)
  })

  it('all subtle colors are still readable with white text', () => {
    for (let i = 0; i < 20; i++) {
      const bg = generateSubtleBg(i, DEFAULT_DARK_BG)
      const fg = bestForeground(bg)
      const ratio = contrastRatio(fg, bg)
      expect(ratio, `index=${i} bg=${bg}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('works with a light base color too', () => {
    const lightBase = '#f0f0f0'
    for (let i = 0; i < 8; i++) {
      const subtle = generateSubtleBg(i, lightBase)
      const dist = colorDistance(subtle, lightBase)
      expect(dist).toBeLessThan(25)
      expect(dist).toBeGreaterThan(2)
    }
  })

  it('is deterministic', () => {
    expect(generateSubtleBg(3, DEFAULT_DARK_BG)).toBe(generateSubtleBg(3, DEFAULT_DARK_BG))
  })
})

describe('colorDistance', () => {
  it('returns 0 for identical colors', () => {
    expect(colorDistance('#1e1e1e', '#1e1e1e')).toBe(0)
  })

  it('returns high value for black vs white', () => {
    expect(colorDistance('#000000', '#ffffff')).toBeGreaterThan(400)
  })
})
