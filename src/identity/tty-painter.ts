import { writeFileSync } from 'node:fs'
import { bestForeground } from './color-contrast.js'

export function buildBgColorSequence(hexColor: string): string {
  return `\x1b]11;${hexColor}\x07`
}

export function buildFgColorSequence(hexColor: string): string {
  return `\x1b]10;${hexColor}\x07`
}

export function buildTitleSequence(name: string): string {
  return `\x1b]0;[${name}]\x07`
}

export function buildPaintSequence(bgHex: string, name: string): string {
  const fgHex = bestForeground(bgHex)
  return buildBgColorSequence(bgHex) + buildFgColorSequence(fgHex) + buildTitleSequence(name)
}

export function buildResetSequence(): string {
  return `\x1b]11;\x07\x1b]10;\x07\x1b]0;\x07`
}

export function paintTerminal(tty: string, bgHex: string, name: string): boolean {
  const device = `/dev/${tty}`
  try {
    writeFileSync(device, buildPaintSequence(bgHex, name))
    return true
  } catch {
    return false
  }
}

export function unpaintTerminal(tty: string): boolean {
  const device = `/dev/${tty}`
  try {
    writeFileSync(device, buildResetSequence())
    return true
  } catch {
    return false
  }
}
