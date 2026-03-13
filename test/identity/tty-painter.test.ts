import { describe, it, expect } from 'vitest'
import {
  buildBgColorSequence,
  buildTitleSequence,
  buildResetSequence,
} from '../../src/identity/tty-painter.js'

describe('buildBgColorSequence', () => {
  it('generates OSC 11 escape sequence for hex color', () => {
    const seq = buildBgColorSequence('#ff6b6b')
    expect(seq).toBe('\x1b]11;#ff6b6b\x07')
  })

  it('works with different colors', () => {
    const seq = buildBgColorSequence('#4ecdc4')
    expect(seq).toBe('\x1b]11;#4ecdc4\x07')
  })
})

describe('buildTitleSequence', () => {
  it('generates OSC 0 escape sequence for title', () => {
    const seq = buildTitleSequence('arthur')
    expect(seq).toBe('\x1b]0;[arthur]\x07')
  })

  it('wraps name in brackets', () => {
    const seq = buildTitleSequence('seo-geo')
    expect(seq).toContain('[seo-geo]')
  })
})

describe('buildResetSequence', () => {
  it('resets background and title', () => {
    const seq = buildResetSequence()
    expect(seq).toContain('\x1b]11;')
    expect(seq).toContain('\x1b]0;')
  })
})
