import { describe, it, expect } from 'vitest'
import { parseFilter, applyFilter } from '../../src/state/filter-engine.js'
import type { AgentBasic } from '../../src/types/agent.js'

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

describe('parseFilter + applyFilter', () => {
  const agents: readonly AgentBasic[] = [
    mockAgent({ pid: 1, name: 'alpha', status: 'active', agentType: 'claude', cpuPercent: 80, memoryMB: 2000 }),
    mockAgent({ pid: 2, name: 'beta', status: 'idle', agentType: 'codex', cpuPercent: 10, memoryMB: 500 }),
    mockAgent({ pid: 3, name: 'gamma', status: 'error', agentType: 'claude', cpuPercent: 60, memoryMB: 1200 }),
    mockAgent({ pid: 4, name: 'delta', status: 'stopped', agentType: 'codex', cpuPercent: 0, memoryMB: 100 }),
  ]

  it('empty filter matches all agents', () => {
    const filter = parseFilter('')
    expect(applyFilter(agents, filter)).toEqual(agents)
  })

  it('filters by active status', () => {
    const result = applyFilter(agents, parseFilter('active'))
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('alpha')
  })

  it('filters by idle status', () => {
    const result = applyFilter(agents, parseFilter('idle'))
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('beta')
  })

  it('filters by error status', () => {
    const result = applyFilter(agents, parseFilter('error'))
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('gamma')
  })

  it('filters by stopped status', () => {
    const result = applyFilter(agents, parseFilter('stopped'))
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('delta')
  })

  it('filters by claude agent type', () => {
    const result = applyFilter(agents, parseFilter('claude'))
    expect(result).toHaveLength(2)
    expect(result.map(a => a.name)).toEqual(['alpha', 'gamma'])
  })

  it('filters by codex agent type', () => {
    const result = applyFilter(agents, parseFilter('codex'))
    expect(result).toHaveLength(2)
    expect(result.map(a => a.name)).toEqual(['beta', 'delta'])
  })

  it('filters by cpu>50', () => {
    const result = applyFilter(agents, parseFilter('cpu>50'))
    expect(result).toHaveLength(2)
    expect(result.map(a => a.name)).toEqual(['alpha', 'gamma'])
  })

  it('filters by mem>1000', () => {
    const result = applyFilter(agents, parseFilter('mem>1000'))
    expect(result).toHaveLength(2)
    expect(result.map(a => a.name)).toEqual(['alpha', 'gamma'])
  })

  it('fuzzy matches against name', () => {
    const result = applyFilter(agents, parseFilter('alp'))
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('alpha')
  })

  it('fuzzy matches against projectName', () => {
    const custom = [mockAgent({ name: 'x', projectName: 'my-dashboard' })]
    const result = applyFilter(custom, parseFilter('dash'))
    expect(result).toHaveLength(1)
  })

  it('combines filters with comma (AND logic)', () => {
    const result = applyFilter(agents, parseFilter('active,claude'))
    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('alpha')
  })

  it('combined filter with no matches returns empty', () => {
    const result = applyFilter(agents, parseFilter('active,codex'))
    expect(result).toHaveLength(0)
  })
})
