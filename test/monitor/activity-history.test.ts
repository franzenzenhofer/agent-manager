import { describe, it, expect } from 'vitest'
import {
  extractToolHistory,
  extractLastMessage,
} from '../../src/monitor/activity-detector.js'
import {
  toolUseLine, bashLine, readLine, grepLine, textLine, userLine,
} from './activity-fixtures.js'

describe('extractToolHistory', () => {
  it('extracts tools from multiple events', () => {
    const history = extractToolHistory([toolUseLine, bashLine, readLine], 10)
    expect(history).toHaveLength(3)
    expect(history[0]!.tool).toBe('Edit')
    expect(history[1]!.tool).toBe('Bash')
    expect(history[2]!.tool).toBe('Read')
  })

  it('limits entries to maxEntries', () => {
    const history = extractToolHistory([toolUseLine, bashLine, readLine], 2)
    expect(history).toHaveLength(2)
    expect(history[0]!.tool).toBe('Bash')
    expect(history[1]!.tool).toBe('Read')
  })

  it('extracts Grep target as pattern', () => {
    const history = extractToolHistory([grepLine], 5)
    expect(history[0]!.target).toBe('TODO')
  })

  it('skips non-tool-use and malformed lines', () => {
    const history = extractToolHistory(
      [userLine, 'bad json', textLine, bashLine],
      10,
    )
    expect(history).toHaveLength(1)
    expect(history[0]!.tool).toBe('Bash')
  })

  it('returns empty for no tool events', () => {
    expect(extractToolHistory([textLine, userLine], 5)).toEqual([])
  })
})

describe('extractLastMessage', () => {
  it('extracts text from last assistant text block', () => {
    expect(extractLastMessage([toolUseLine, textLine])).toBe('Done!')
  })

  it('returns null when no text blocks exist', () => {
    expect(extractLastMessage([userLine, toolUseLine])).toBeNull()
  })

  it('truncates to 200 chars', () => {
    const longText = 'A'.repeat(300)
    const line = JSON.stringify({
      type: 'assistant',
      message: { content: [{ type: 'text', text: longText }] },
    })
    const result = extractLastMessage([line])
    expect(result).toHaveLength(200)
  })

  it('returns null for empty input', () => {
    expect(extractLastMessage([])).toBeNull()
  })

  it('skips malformed lines', () => {
    expect(extractLastMessage(['nope', textLine])).toBe('Done!')
  })
})
