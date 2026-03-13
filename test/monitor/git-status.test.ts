import { describe, it, expect } from 'vitest'
import { parseGitDiffStat, parseGitBranch } from '../../src/monitor/git-status.js'

describe('parseGitDiffStat', () => {
  it('parses single modified file', () => {
    const output = ' src/index.ts | 42 ++++++++++++--\n 1 file changed, 38 insertions(+), 4 deletions(-)\n'
    const changes = parseGitDiffStat(output)
    expect(changes).toHaveLength(1)
    expect(changes[0]!.path).toBe('src/index.ts')
    expect(changes[0]!.status).toBe('M')
    expect(changes[0]!.additions).toBe(38)
    expect(changes[0]!.deletions).toBe(4)
  })

  it('parses multiple files', () => {
    const output = [
      ' src/a.ts | 10 +++++++---',
      ' src/b.ts | 5 +++++',
      ' 2 files changed, 12 insertions(+), 3 deletions(-)',
    ].join('\n')
    const changes = parseGitDiffStat(output)
    expect(changes).toHaveLength(2)
  })

  it('handles new file (all additions)', () => {
    const output = ' src/new.ts | 115 +++++++++\n 1 file changed, 115 insertions(+)\n'
    const changes = parseGitDiffStat(output)
    expect(changes).toHaveLength(1)
    expect(changes[0]!.status).toBe('A')
    expect(changes[0]!.additions).toBe(115)
    expect(changes[0]!.deletions).toBe(0)
  })

  it('handles empty output', () => {
    expect(parseGitDiffStat('')).toEqual([])
  })

  it('handles no changes', () => {
    expect(parseGitDiffStat('\n')).toEqual([])
  })
})

describe('parseGitBranch', () => {
  it('parses branch name', () => {
    expect(parseGitBranch('main\n')).toBe('main')
  })

  it('handles feature branch', () => {
    expect(parseGitBranch('feature/whatsapp-v2\n')).toBe('feature/whatsapp-v2')
  })

  it('handles empty output', () => {
    expect(parseGitBranch('')).toBeNull()
  })

  it('trims whitespace', () => {
    expect(parseGitBranch('  main  \n')).toBe('main')
  })
})
