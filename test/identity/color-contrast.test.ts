import { describe, it, expect } from 'vitest'
import {
  relativeLuminance,
  contrastRatio,
  bestForeground,
  isReadable,
  ensureReadablePair,
} from '../../src/identity/color-contrast.js'

describe('relativeLuminance', () => {
  it('returns 0 for black', () => {
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 4)
  })

  it('returns 1 for white', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 4)
  })

  it('returns ~0.2126 for pure red', () => {
    expect(relativeLuminance('#ff0000')).toBeCloseTo(0.2126, 3)
  })

  it('returns ~0.7152 for pure green', () => {
    expect(relativeLuminance('#00ff00')).toBeCloseTo(0.7152, 3)
  })

  it('returns ~0.0722 for pure blue', () => {
    expect(relativeLuminance('#0000ff')).toBeCloseTo(0.0722, 3)
  })
})

describe('contrastRatio', () => {
  it('returns 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
  })

  it('returns 1 for same color', () => {
    expect(contrastRatio('#ff6b6b', '#ff6b6b')).toBeCloseTo(1, 1)
  })

  it('is symmetric', () => {
    const a = contrastRatio('#ff6b6b', '#000000')
    const b = contrastRatio('#000000', '#ff6b6b')
    expect(a).toBeCloseTo(b, 5)
  })
})

describe('bestForeground', () => {
  it('returns white for dark backgrounds', () => {
    expect(bestForeground('#000000')).toBe('#ffffff')
    expect(bestForeground('#1a1a2e')).toBe('#ffffff')
    expect(bestForeground('#2d1b4e')).toBe('#ffffff')
  })

  it('returns black for light backgrounds', () => {
    expect(bestForeground('#ffffff')).toBe('#000000')
    expect(bestForeground('#ffd93d')).toBe('#000000')
    expect(bestForeground('#95e06c')).toBe('#000000')
  })
})

describe('isReadable', () => {
  it('black on white is readable (ratio 21:1)', () => {
    expect(isReadable('#000000', '#ffffff')).toBe(true)
  })

  it('same color is not readable (ratio 1:1)', () => {
    expect(isReadable('#888888', '#888888')).toBe(false)
  })

  it('uses WCAG AA threshold of 4.5 by default', () => {
    // gray on white has low contrast
    expect(isReadable('#999999', '#ffffff')).toBe(false)
  })
})

describe('ensureReadablePair', () => {
  it('returns original color and best foreground', () => {
    const pair = ensureReadablePair('#1a1a2e')
    expect(pair.bg).toBe('#1a1a2e')
    expect(pair.fg).toBe('#ffffff')
    expect(isReadable(pair.fg, pair.bg)).toBe(true)
  })

  it('always produces a readable pair', () => {
    // Test with 100 generated colors
    for (let i = 0; i < 100; i++) {
      const hue = (i * 137.508) % 360
      const h = Math.round(hue)
      const hex = hslToHexSimple(h, 50, 50)
      const pair = ensureReadablePair(hex)
      const ratio = contrastRatio(pair.fg, pair.bg)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    }
  })
})

// Simple HSL to hex for test data generation
function hslToHexSimple(h: number, s: number, l: number): string {
  const sN = s / 100
  const lN = l / 100
  const a = sN * Math.min(lN, 1 - lN)
  const f = (n: number): number => {
    const k = (n + h / 30) % 12
    return lN - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
  }
  const toHex = (v: number): string => Math.round(v * 255).toString(16).padStart(2, '0')
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`
}
