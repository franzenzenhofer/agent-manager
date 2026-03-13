import { describe, it, expect } from 'vitest'
import { parseGhosttyBackground, detectTerminalBg } from '../../src/identity/terminal-bg.js'

describe('parseGhosttyBackground', () => {
  it('parses "background = #0d4d0d" format', () => {
    expect(parseGhosttyBackground('background = #0d4d0d\n')).toBe('#0d4d0d')
  })

  it('parses with extra whitespace', () => {
    expect(parseGhosttyBackground('  background  =  #1e1e1e  \n')).toBe('#1e1e1e')
  })

  it('returns null for empty input', () => {
    expect(parseGhosttyBackground('')).toBeNull()
  })

  it('returns null if no background line', () => {
    expect(parseGhosttyBackground('font-size = 13\n')).toBeNull()
  })

  it('handles multi-line config', () => {
    const config = 'font-size = 13\nbackground = #282828\nforeground = #ebdbb2\n'
    expect(parseGhosttyBackground(config)).toBe('#282828')
  })
})

describe('detectTerminalBg', () => {
  it('returns a valid hex color', async () => {
    const bg = await detectTerminalBg()
    expect(bg).toMatch(/^#[0-9a-f]{6}$/)
  })
})
