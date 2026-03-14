import { describe, it, expect } from 'vitest'
import {
  buildBgColorSequence,
  buildTitleSequence,
  buildResetSequence,
  buildColorOnlySequence,
  buildPaintSequence,
} from '../../src/identity/tty-painter.js'

describe('buildBgColorSequence', () => {
  it('generates OSC 11 escape sequence', () => {
    expect(buildBgColorSequence('#ff6b6b')).toBe('\x1b]11;#ff6b6b\x07')
  })
})

describe('buildTitleSequence', () => {
  it('includes name and agent type', () => {
    const seq = buildTitleSequence('arthur', 'claude')
    expect(seq).toBe('\x1b]0;[arthur] Claude\x07')
  })

  it('capitalizes agent type', () => {
    const seq = buildTitleSequence('seervo', 'codex')
    expect(seq).toContain('[seervo] Codex')
  })
})

describe('buildColorOnlySequence', () => {
  it('sets bg and fg but not title', () => {
    const seq = buildColorOnlySequence('#1a1a2e')
    expect(seq).toContain('\x1b]11;#1a1a2e\x07')
    expect(seq).toContain('\x1b]10;')
    expect(seq).not.toContain('\x1b]0;')
  })
})

describe('buildPaintSequence', () => {
  it('sets bg, fg, and title', () => {
    const seq = buildPaintSequence('#1a1a2e', 'test', 'claude')
    expect(seq).toContain('\x1b]11;#1a1a2e\x07')
    expect(seq).toContain('\x1b]10;')
    expect(seq).toContain('[test] Claude')
  })
})

describe('buildResetSequence', () => {
  it('resets bg, fg, and title', () => {
    const seq = buildResetSequence()
    expect(seq).toContain('\x1b]11;')
    expect(seq).toContain('\x1b]10;')
    expect(seq).toContain('\x1b]0;')
  })
})
