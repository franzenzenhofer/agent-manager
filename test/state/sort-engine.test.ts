import { describe, it, expect } from 'vitest'
import { sortAgents } from '../../src/state/sort-engine.js'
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

describe('sortAgents', () => {
  const agents: readonly AgentBasic[] = [
    mockAgent({ pid: 3, name: 'gamma', cpuPercent: 30, memoryMB: 800, projectName: 'proj-b', status: 'idle' }),
    mockAgent({ pid: 1, name: 'alpha', cpuPercent: 80, memoryMB: 200, projectName: 'proj-a', status: 'active' }),
    mockAgent({ pid: 2, name: 'beta', cpuPercent: 50, memoryMB: 500, projectName: 'proj-c', status: 'error' }),
  ]

  it('sorts by name ascending', () => {
    const result = sortAgents(agents, 'name', false)
    expect(result.map(a => a.name)).toEqual(['alpha', 'beta', 'gamma'])
  })

  it('sorts by name descending', () => {
    const result = sortAgents(agents, 'name', true)
    expect(result.map(a => a.name)).toEqual(['gamma', 'beta', 'alpha'])
  })

  it('sorts by cpu ascending', () => {
    const result = sortAgents(agents, 'cpu', false)
    expect(result.map(a => a.cpuPercent)).toEqual([30, 50, 80])
  })

  it('sorts by cpu descending', () => {
    const result = sortAgents(agents, 'cpu', true)
    expect(result.map(a => a.cpuPercent)).toEqual([80, 50, 30])
  })

  it('sorts by mem ascending', () => {
    const result = sortAgents(agents, 'mem', false)
    expect(result.map(a => a.memoryMB)).toEqual([200, 500, 800])
  })

  it('sorts by project ascending', () => {
    const result = sortAgents(agents, 'project', false)
    expect(result.map(a => a.projectName)).toEqual(['proj-a', 'proj-b', 'proj-c'])
  })

  it('sorts by status ascending', () => {
    const result = sortAgents(agents, 'status', false)
    expect(result.map(a => a.status)).toEqual(['active', 'error', 'idle'])
  })

  it('sorts by pid ascending', () => {
    const result = sortAgents(agents, 'pid', false)
    expect(result.map(a => a.pid)).toEqual([1, 2, 3])
  })

  it('returns empty array for empty input', () => {
    expect(sortAgents([], 'name', false)).toEqual([])
  })

  it('returns single element unchanged', () => {
    const single = [mockAgent({ name: 'solo' })]
    expect(sortAgents(single, 'name', false)).toEqual(single)
  })

  it('preserves order for equal values (stable sort)', () => {
    const same = [
      mockAgent({ pid: 1, name: 'first', cpuPercent: 50 }),
      mockAgent({ pid: 2, name: 'second', cpuPercent: 50 }),
      mockAgent({ pid: 3, name: 'third', cpuPercent: 50 }),
    ]
    const result = sortAgents(same, 'cpu', false)
    expect(result.map(a => a.name)).toEqual(['first', 'second', 'third'])
  })

  it('does not mutate the input array', () => {
    const original = [...agents]
    sortAgents(agents, 'name', false)
    expect(agents).toEqual(original)
  })
})
