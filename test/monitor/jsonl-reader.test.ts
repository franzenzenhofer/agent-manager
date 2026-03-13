import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { readLastLines, readLastBytes } from '../../src/monitor/jsonl-reader.js'

let dir: string
beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'jsonl-reader-')) })
afterAll(() => { rmSync(dir, { recursive: true, force: true }) })

describe('readLastBytes', () => {
  it('reads the tail of a file', () => {
    const p = join(dir, 'tail.txt')
    writeFileSync(p, 'aaaa\nbbbb\ncccc\n')
    expect(readLastBytes(p, 10)).toBe('bbbb\ncccc\n')
  })

  it('reads entire file when maxBytes exceeds file size', () => {
    writeFileSync(join(dir, 'small.txt'), 'hi\n')
    expect(readLastBytes(join(dir, 'small.txt'), 8192)).toBe('hi\n')
  })

  it('returns empty string for empty file', () => {
    writeFileSync(join(dir, 'empty.txt'), '')
    expect(readLastBytes(join(dir, 'empty.txt'), 8192)).toBe('')
  })

  it('returns empty string for missing file', () => {
    expect(readLastBytes(join(dir, 'nope.txt'), 8192)).toBe('')
  })
})

describe('readLastLines', () => {
  it('reads last 3 lines from a 10-line file', () => {
    const p = join(dir, 'ten.jsonl')
    const lines = Array.from({ length: 10 }, (_, i) => `line${i}`)
    writeFileSync(p, lines.join('\n') + '\n')
    expect(readLastLines(p, 3)).toEqual(['line7', 'line8', 'line9'])
  })

  it('returns all lines when maxLines exceeds file lines', () => {
    writeFileSync(join(dir, 'three.jsonl'), 'a\nb\nc\n')
    expect(readLastLines(join(dir, 'three.jsonl'), 5)).toEqual(['a', 'b', 'c'])
  })

  it('returns empty array for empty file', () => {
    writeFileSync(join(dir, 'empty2.jsonl'), '')
    expect(readLastLines(join(dir, 'empty2.jsonl'), 5)).toEqual([])
  })

  it('handles trailing newline correctly', () => {
    writeFileSync(join(dir, 'trailing.jsonl'), 'x\ny\n')
    expect(readLastLines(join(dir, 'trailing.jsonl'), 2)).toEqual(['x', 'y'])
  })

  it('handles very long lines (single line > 8192 bytes)', () => {
    const longLine = 'X'.repeat(10000)
    writeFileSync(join(dir, 'long.jsonl'), `short\n${longLine}\n`)
    expect(readLastLines(join(dir, 'long.jsonl'), 1)).toEqual([longLine])
  })

  it('returns empty array for missing file', () => {
    expect(readLastLines(join(dir, 'ghost.jsonl'), 3)).toEqual([])
  })
})
