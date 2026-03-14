import { writeFileSync } from 'node:fs'
import { bestForeground } from './color-contrast.js'
import type { AgentType } from '../types/agent.js'

export function buildBgColorSequence(hexColor: string): string {
  return `\x1b]11;${hexColor}\x07`
}

export function buildFgColorSequence(hexColor: string): string {
  return `\x1b]10;${hexColor}\x07`
}

export function buildTitleSequence(name: string, agentType: AgentType): string {
  const typeLabel = agentType.charAt(0).toUpperCase() + agentType.slice(1)
  return `\x1b]0;[${name}] ${typeLabel}\x07`
}

export function buildPaintSequence(bgHex: string, name: string, agentType: AgentType): string {
  const fgHex = bestForeground(bgHex)
  return buildBgColorSequence(bgHex) + buildFgColorSequence(fgHex) + buildTitleSequence(name, agentType)
}

export function buildColorOnlySequence(bgHex: string): string {
  const fgHex = bestForeground(bgHex)
  return buildBgColorSequence(bgHex) + buildFgColorSequence(fgHex)
}

export function buildResetSequence(): string {
  return `\x1b]11;\x07\x1b]10;\x07\x1b]0;\x07`
}

export function paintTerminal(tty: string, bgHex: string, name: string, agentType: AgentType): boolean {
  try {
    writeFileSync(`/dev/${tty}`, buildPaintSequence(bgHex, name, agentType))
    return true
  } catch { return false }
}

export function paintColorsOnly(tty: string, bgHex: string): boolean {
  try {
    writeFileSync(`/dev/${tty}`, buildColorOnlySequence(bgHex))
    return true
  } catch { return false }
}

export function nameTerminal(tty: string, name: string, agentType: AgentType): boolean {
  try {
    writeFileSync(`/dev/${tty}`, buildTitleSequence(name, agentType))
    return true
  } catch { return false }
}

export function unpaintTerminal(tty: string): boolean {
  try {
    writeFileSync(`/dev/${tty}`, buildResetSequence())
    return true
  } catch { return false }
}
