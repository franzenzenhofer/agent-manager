import { hslToHex } from './color-generator.js'

const GOLDEN_ANGLE = 137.508

export function hexToHsl(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, Math.round(l * 1000) / 10]

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

  const hue = max === r
    ? ((g - b) / d + (g < b ? 6 : 0)) / 6
    : max === g
      ? ((b - r) / d + 2) / 6
      : ((r - g) / d + 4) / 6

  return [
    Math.round(hue * 3600) / 10,
    Math.round(s * 1000) / 10,
    Math.round(l * 1000) / 10,
  ]
}

export function colorDistance(hex1: string, hex2: string): number {
  const h1 = hex1.replace('#', '')
  const h2 = hex2.replace('#', '')
  const dr = parseInt(h1.slice(0, 2), 16) - parseInt(h2.slice(0, 2), 16)
  const dg = parseInt(h1.slice(2, 4), 16) - parseInt(h2.slice(2, 4), 16)
  const db = parseInt(h1.slice(4, 6), 16) - parseInt(h2.slice(4, 6), 16)
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

export function generateSubtleBg(index: number, baseBgHex: string): string {
  const [baseH, baseS, baseL] = hexToHsl(baseBgHex)
  const isDark = baseL < 50

  // Spread hues wider: ±60° band gives visible color difference per tab
  const hueOffset = ((index * GOLDEN_ANGLE) % 120) - 60
  const hue = (baseH + hueOffset + 360) % 360

  // Boost saturation enough to see the tint, but stay tasteful
  const satBoost = 8 + (index % 4) * 4       // +8 to +20 above base
  const saturation = Math.max(10, Math.min(baseS + satBoost, 50))

  // Shift lightness slightly (±2-4%)
  const lShift = 2 + (index % 3)
  const lightness = isDark ? baseL + lShift : baseL - lShift

  return hslToHex(hue, saturation, Math.max(4, Math.min(96, lightness)))
}
