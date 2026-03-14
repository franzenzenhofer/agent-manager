import { describe, it, expect } from 'vitest'
import { generateBgColor, generateAgentColor } from '../../src/identity/color-generator.js'
import { contrastRatio, bestForeground } from '../../src/identity/color-contrast.js'
import { buildPaintSequence } from '../../src/identity/tty-painter.js'

describe('generated bg colors readability', () => {
  it('all 100 bg colors are readable with auto-selected foreground', () => {
    for (let i = 0; i < 100; i++) {
      const bg = generateBgColor(i)
      const fg = bestForeground(bg)
      const ratio = contrastRatio(fg, bg)
      expect(ratio, `bg=${bg} fg=${fg} index=${i}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('all 100 agent colors are readable on dark terminal (#1e1e1e)', () => {
    const terminalBg = '#1e1e1e'
    for (let i = 0; i < 100; i++) {
      const color = generateAgentColor(i)
      const ratio = contrastRatio(color, terminalBg)
      expect(ratio, `color=${color} index=${i}`).toBeGreaterThanOrEqual(3.0)
    }
  })
})

describe('buildPaintSequence', () => {
  it('includes bg, fg, and title with agent type', () => {
    const seq = buildPaintSequence('#1a1a2e', 'arthur', 'claude')
    expect(seq).toContain('\x1b]11;#1a1a2e\x07')
    expect(seq).toContain('\x1b]10;')
    expect(seq).toContain('[arthur] Claude')
  })

  it('sets white foreground for dark background', () => {
    const seq = buildPaintSequence('#0a0a0a', 'test', 'claude')
    expect(seq).toContain('\x1b]10;#ffffff\x07')
  })

  it('sets black foreground for light background', () => {
    const seq = buildPaintSequence('#f0f0f0', 'test', 'codex')
    expect(seq).toContain('\x1b]10;#000000\x07')
  })
})
