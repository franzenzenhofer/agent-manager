import { describe, it, expect } from 'vitest'
import {
  buildSwitchScript,
  parseTtyToTabIndex,
} from '../../src/control/tab-switcher.js'

describe('parseTtyToTabIndex', () => {
  const loginLines = [
    '31101   931 ttys000  Fri Mar 13 00:04:58 2026  /usr/bin/login',
    '67137   931 ttys002  Fri Mar 13 09:41:59 2026  /usr/bin/login',
    '58916   931 ttys006  Fri Mar 13 10:36:39 2026  /usr/bin/login',
    '11570   931 ttys008  Fri Mar 13 11:37:40 2026  /usr/bin/login',
    ' 9441   931 ttys001  Fri Mar 13 22:15:53 2026  /usr/bin/login',
    '17303   931 ttys003  Fri Mar 13 22:26:07 2026  /usr/bin/login',
  ].join('\n')

  it('maps ttys000 to tab 1 (first created)', () => {
    const map = parseTtyToTabIndex(loginLines)
    expect(map.get('ttys000')).toBe(1)
  })

  it('maps ttys002 to tab 2', () => {
    const map = parseTtyToTabIndex(loginLines)
    expect(map.get('ttys002')).toBe(2)
  })

  it('maps ttys006 to tab 3', () => {
    const map = parseTtyToTabIndex(loginLines)
    expect(map.get('ttys006')).toBe(3)
  })

  it('handles empty input', () => {
    const map = parseTtyToTabIndex('')
    expect(map.size).toBe(0)
  })
})

describe('buildSwitchScript', () => {
  it('generates Cmd+N keystroke for tab index 1-9', () => {
    const script = buildSwitchScript(3)
    expect(script).toContain('Ghostty')
    expect(script).toContain('keystroke "3"')
    expect(script).toContain('command down')
  })

  it('generates Cmd+1 for tab 1', () => {
    const script = buildSwitchScript(1)
    expect(script).toContain('keystroke "1"')
  })

  it('handles tab > 9 gracefully', () => {
    const script = buildSwitchScript(12)
    // For tabs > 9, just activate Ghostty (no direct shortcut)
    expect(script).toContain('activate')
  })
})
