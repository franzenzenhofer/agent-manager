import { describe, it, expect } from 'vitest'
import type { AgentBasic } from '../../src/types/agent.js'
import { formatAgentTable, formatAgentStatus } from '../../src/output/text-formatter.js'

function mockAgent(overrides: Partial<AgentBasic> = {}): AgentBasic {
  return {
    pid: 1000,
    tty: 's000',
    name: 'test',
    colorHex: '#ff0000',
    status: 'active',
    cwd: '/dev/test',
    projectName: 'test',
    agentType: 'claude',
    cpuPercent: 5.0,
    memoryMB: 400,
    ...overrides,
  }
}

describe('formatAgentTable', () => {
  it('returns header only for empty array', () => {
    const result = formatAgentTable([])
    const lines = result.split('\n')
    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatch(/PID/)
    expect(lines[0]).toMatch(/NAME/)
    expect(lines[0]).toMatch(/PROJECT/)
    expect(lines[0]).toMatch(/STATUS/)
    expect(lines[0]).toMatch(/CPU/)
    expect(lines[0]).toMatch(/MEM/)
  })

  it('formats single agent as header + 1 row', () => {
    const agent = mockAgent({ pid: 62863, name: 'arthur', cwd: '~/dev/arthur', cpuPercent: 4.1, memoryMB: 449 })
    const result = formatAgentTable([agent])
    const lines = result.split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[1]).toContain('62863')
    expect(lines[1]).toContain('arthur')
    expect(lines[1]).toContain('4.1%')
    expect(lines[1]).toContain('449MB')
  })

  it('aligns columns for multiple agents', () => {
    const agents = [
      mockAgent({ pid: 62863, name: 'arthur', cwd: '~/dev/arthur', status: 'active', cpuPercent: 4.1, memoryMB: 449 }),
      mockAgent({ pid: 39280, name: 'seo-geo', cwd: '~/dev/seo-geo', status: 'idle', cpuPercent: 0.2, memoryMB: 412 }),
    ]
    const result = formatAgentTable(agents)
    const lines = result.split('\n')
    expect(lines).toHaveLength(3)
    // All column headers should be on the same line
    const header = lines[0] ?? ''
    const pidIdx = header.indexOf('PID')
    // PID column values should be right-aligned in both rows
    expect((lines[1] ?? '').indexOf('62863')).toBeLessThanOrEqual(pidIdx + 5)
    expect((lines[2] ?? '').indexOf('39280')).toBeLessThanOrEqual(pidIdx + 5)
  })

  it('truncates long project names', () => {
    const agent = mockAgent({ cwd: '/very/long/path/to/some/deeply/nested/project' })
    const result = formatAgentTable([agent])
    const lines = result.split('\n')
    expect((lines[1] ?? '').length).toBeLessThan(120)
  })
})

describe('formatAgentStatus', () => {
  it('produces correct single-line format', () => {
    const agent = mockAgent({ pid: 62863, name: 'arthur', status: 'active', cpuPercent: 4.1, memoryMB: 449 })
    const result = formatAgentStatus(agent)
    expect(result).toBe('arthur (PID 62863) active 4.1% CPU 449MB')
  })
})
