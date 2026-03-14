import { describe, it, expect } from 'vitest'
import { buildMenuClickScript } from '../../src/control/tab-switcher.js'

describe('buildMenuClickScript', () => {
  it('generates AppleScript to click Window menu item', () => {
    const script = buildMenuClickScript('[arthur] Claude')
    expect(script).toContain('Ghostty')
    expect(script).toContain('activate')
    expect(script).toContain('[arthur] Claude')
    expect(script).toContain('menu "Window"')
  })

  it('escapes double quotes in menu item name', () => {
    const script = buildMenuClickScript('test "quoted"')
    expect(script).toContain('test \\"quoted\\"')
  })

  it('works with Codex type', () => {
    const script = buildMenuClickScript('[seervo] Codex')
    expect(script).toContain('[seervo] Codex')
  })
})
