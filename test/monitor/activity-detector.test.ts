import { describe, it, expect } from 'vitest'
import { detectActivity } from '../../src/monitor/activity-detector.js'
import {
  toolUseLine, bashLine, thinkingLine, textLine, userLine,
} from './activity-fixtures.js'

describe('detectActivity', () => {
  it('detects tool-use with Edit', () => {
    const act = detectActivity([userLine, toolUseLine])
    expect(act).toEqual({
      kind: 'tool-use',
      toolName: 'Edit',
      target: 'src/foo.ts',
    })
  })

  it('detects tool-use with Bash', () => {
    const act = detectActivity([bashLine])
    expect(act).toEqual({
      kind: 'tool-use',
      toolName: 'Bash',
      target: 'npm test',
    })
  })

  it('detects thinking', () => {
    expect(detectActivity([thinkingLine])).toEqual({ kind: 'thinking' })
  })

  it('detects waiting-input when last is user', () => {
    expect(detectActivity([textLine, userLine])).toEqual({
      kind: 'waiting-input',
    })
  })

  it('detects idle for text-only assistant', () => {
    expect(detectActivity([textLine])).toEqual({ kind: 'idle' })
  })

  it('returns unknown for empty lines', () => {
    expect(detectActivity([])).toEqual({ kind: 'unknown' })
  })

  it('skips malformed JSON gracefully', () => {
    expect(detectActivity(['not json', toolUseLine])).toEqual({
      kind: 'tool-use',
      toolName: 'Edit',
      target: 'src/foo.ts',
    })
  })

  it('returns unknown for only malformed lines', () => {
    expect(detectActivity(['bad', '{broken'])).toEqual({ kind: 'unknown' })
  })
})
