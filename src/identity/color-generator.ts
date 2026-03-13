const GOLDEN_ANGLE = 137.508

export function simpleHash(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i)
    hash = ((hash << 5) - hash + char) | 0
  }
  return Math.abs(hash)
}

export function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100
  const lNorm = l / 100
  const a = sNorm * Math.min(lNorm, 1 - lNorm)

  const f = (n: number): number => {
    const k = (n + h / 30) % 12
    return lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
  }

  const toHex = (val: number): string =>
    Math.round(val * 255).toString(16).padStart(2, '0')

  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`
}

export function generateAgentColor(index: number): string {
  const hue = (index * GOLDEN_ANGLE) % 360
  const saturation = 65 + (index % 3) * 10
  const lightness = 50 + (index % 5) * 5
  return hslToHex(hue, saturation, lightness)
}

export function generateBgColor(index: number): string {
  const hue = (index * GOLDEN_ANGLE) % 360
  const saturation = 25 + (index % 3) * 5
  const lightness = 10 + (index % 4) * 2
  return hslToHex(hue, saturation, lightness)
}

export function projectHue(cwd: string): number {
  return (simpleHash(cwd) * GOLDEN_ANGLE) % 360
}
