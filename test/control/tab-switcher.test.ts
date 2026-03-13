import { describe, it, expect } from 'vitest'
import { buildAppleScript } from '../../src/control/tab-switcher.js'

describe('buildAppleScript', () => {
  it('generates AppleScript to activate Ghostty and focus a tab by TTY', () => {
    const script = buildAppleScript('ttys006')
    expect(script).toContain('Ghostty')
    expect(script).toContain('activate')
    expect(script).toContain('ttys006')
  })

  it('generates script for different TTY', () => {
    const script = buildAppleScript('ttys002')
    expect(script).toContain('ttys002')
  })

  it('escapes special characters in TTY name', () => {
    const script = buildAppleScript('ttys"inject')
    expect(script).not.toContain('"inject"')
  })
})
