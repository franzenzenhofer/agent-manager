const WCAG_AA_THRESHOLD = 4.5

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ]
}

function linearize(channel: number): number {
  return channel <= 0.03928
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1)
  const l2 = relativeLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function bestForeground(bgHex: string): string {
  const withWhite = contrastRatio(bgHex, '#ffffff')
  const withBlack = contrastRatio(bgHex, '#000000')
  return withWhite >= withBlack ? '#ffffff' : '#000000'
}

export function isReadable(fgHex: string, bgHex: string): boolean {
  return contrastRatio(fgHex, bgHex) >= WCAG_AA_THRESHOLD
}

export type ReadablePair = { readonly bg: string; readonly fg: string }

export function ensureReadablePair(bgHex: string): ReadablePair {
  return { bg: bgHex, fg: bestForeground(bgHex) }
}
