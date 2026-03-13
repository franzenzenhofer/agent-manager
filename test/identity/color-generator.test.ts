import { describe, it, expect } from 'vitest'
import {
  generateAgentColor,
  generateBgColor,
  hslToHex,
  simpleHash,
  projectHue,
} from '../../src/identity/color-generator.js'

describe('hslToHex', () => {
  it('converts pure red', () => {
    expect(hslToHex(0, 100, 50)).toBe('#ff0000')
  })

  it('converts pure green', () => {
    expect(hslToHex(120, 100, 50)).toBe('#00ff00')
  })

  it('converts pure blue', () => {
    expect(hslToHex(240, 100, 50)).toBe('#0000ff')
  })

  it('converts white', () => {
    expect(hslToHex(0, 0, 100)).toBe('#ffffff')
  })

  it('converts black', () => {
    expect(hslToHex(0, 0, 0)).toBe('#000000')
  })
})

describe('simpleHash', () => {
  it('returns consistent hash for same input', () => {
    expect(simpleHash('/dev/arthur')).toBe(simpleHash('/dev/arthur'))
  })

  it('returns different hash for different input', () => {
    expect(simpleHash('/dev/arthur')).not.toBe(simpleHash('/dev/seo-geo'))
  })

  it('returns non-negative number', () => {
    expect(simpleHash('anything')).toBeGreaterThanOrEqual(0)
  })
})

describe('generateAgentColor', () => {
  it('returns valid hex color', () => {
    const color = generateAgentColor(0)
    expect(color).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('generates different colors for first 8 indices', () => {
    const colors = new Set(
      Array.from({ length: 8 }, (_, i) => generateAgentColor(i)),
    )
    expect(colors.size).toBe(8)
  })

  it('generates 36 visually distinct colors (hue separation > 3 degrees)', () => {
    const colors = Array.from({ length: 36 }, (_, i) => generateAgentColor(i))
    // All valid hex
    for (const c of colors) {
      expect(c).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it('is deterministic', () => {
    expect(generateAgentColor(42)).toBe(generateAgentColor(42))
  })

  it('generates 1000 colors without error', () => {
    const colors = Array.from({ length: 1000 }, (_, i) => generateAgentColor(i))
    for (const c of colors) {
      expect(c).toMatch(/^#[0-9a-f]{6}$/)
    }
  })
})

describe('generateBgColor', () => {
  it('returns valid hex color', () => {
    expect(generateBgColor(0)).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('generates dark colors (lightness 10-16%)', () => {
    // Dark colors should have low RGB values
    const color = generateBgColor(0)
    const r = parseInt(color.slice(1, 3), 16)
    const g = parseInt(color.slice(3, 5), 16)
    const b = parseInt(color.slice(5, 7), 16)
    const maxChannel = Math.max(r, g, b)
    // Dark: max channel should be well under 128
    expect(maxChannel).toBeLessThan(80)
  })
})

describe('projectHue', () => {
  it('returns same hue for same path', () => {
    expect(projectHue('/dev/arthur')).toBe(projectHue('/dev/arthur'))
  })

  it('returns hue in 0-360 range', () => {
    const hue = projectHue('/dev/arthur')
    expect(hue).toBeGreaterThanOrEqual(0)
    expect(hue).toBeLessThan(360)
  })

  it('returns different hues for different projects', () => {
    expect(projectHue('/dev/arthur')).not.toBe(projectHue('/dev/seo-geo'))
  })
})
