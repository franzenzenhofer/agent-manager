import { describe, it, expect } from 'vitest'
import type { AgentBasic } from '../../src/types/agent.js'
import { computeFleetStats } from '../../src/state/fleet-stats.js'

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

describe('computeFleetStats', () => {
  it('returns all zeros for empty array', () => {
    const stats = computeFleetStats([])
    expect(stats.total).toBe(0)
    expect(stats.byStatus).toEqual({ active: 0, idle: 0, stopped: 0, error: 0 })
    expect(stats.byType).toEqual({ claude: 0, codex: 0, gemini: 0 })
    expect(stats.byProject.size).toBe(0)
    expect(stats.totalCpuPercent).toBe(0)
    expect(stats.totalMemoryMB).toBe(0)
  })

  it('counts a single agent correctly', () => {
    const stats = computeFleetStats([mockAgent()])
    expect(stats.total).toBe(1)
    expect(stats.byStatus.active).toBe(1)
    expect(stats.byType.claude).toBe(1)
    expect(stats.byProject.get('test')).toBe(1)
    expect(stats.totalCpuPercent).toBe(5.0)
    expect(stats.totalMemoryMB).toBe(400)
  })

  it('breaks down multiple agents by status, type, project', () => {
    const agents = [
      mockAgent({ pid: 1, status: 'active', agentType: 'claude', projectName: 'alpha', cpuPercent: 2, memoryMB: 100 }),
      mockAgent({ pid: 2, status: 'idle', agentType: 'codex', projectName: 'beta', cpuPercent: 3, memoryMB: 200 }),
      mockAgent({ pid: 3, status: 'error', agentType: 'gemini', projectName: 'alpha', cpuPercent: 1, memoryMB: 50 }),
    ]
    const stats = computeFleetStats(agents)
    expect(stats.total).toBe(3)
    expect(stats.byStatus).toEqual({ active: 1, idle: 1, stopped: 0, error: 1 })
    expect(stats.byType).toEqual({ claude: 1, codex: 1, gemini: 1 })
    expect(stats.byProject.get('alpha')).toBe(2)
    expect(stats.byProject.get('beta')).toBe(1)
    expect(stats.totalCpuPercent).toBe(6)
    expect(stats.totalMemoryMB).toBe(350)
  })

  it('computes 10K agents in under 10ms', () => {
    const agents = Array.from({ length: 10_000 }, (_, i) =>
      mockAgent({ pid: i, projectName: `p${i % 100}`, cpuPercent: 0.1, memoryMB: 10 }),
    )
    const start = performance.now()
    const stats = computeFleetStats(agents)
    const elapsed = performance.now() - start
    expect(elapsed).toBeLessThan(10)
    expect(stats.total).toBe(10_000)
  })

  it('handles all same status', () => {
    const agents = Array.from({ length: 5 }, (_, i) =>
      mockAgent({ pid: i, status: 'idle' }),
    )
    const stats = computeFleetStats(agents)
    expect(stats.byStatus.idle).toBe(5)
    expect(stats.byStatus.active).toBe(0)
  })

  it('handles mixed types', () => {
    const agents = [
      mockAgent({ pid: 1, agentType: 'claude' }),
      mockAgent({ pid: 2, agentType: 'claude' }),
      mockAgent({ pid: 3, agentType: 'gemini' }),
    ]
    const stats = computeFleetStats(agents)
    expect(stats.byType).toEqual({ claude: 2, codex: 0, gemini: 1 })
  })
})
