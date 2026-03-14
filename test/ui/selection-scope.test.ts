import { describe, it, expect } from 'vitest'
import { getSelectionScope } from '../../src/ui/selection-scope.js'
import type { AgentBasic } from '../../src/types/agent.js'

function mockAgent(name: string): AgentBasic {
  return {
    pid: 1000, tty: 's000', name, colorHex: '#ff0000',
    status: 'active', cwd: '/dev/' + name, projectName: name,
    agentType: 'claude', cpuPercent: 5, memoryMB: 400,
  }
}

const agents = [mockAgent('arthur'), mockAgent('seervo'), mockAgent('seo-geo')]

describe('getSelectionScope', () => {
  it('index 0 = all agents', () => {
    const scope = getSelectionScope(0, agents)
    expect(scope.kind).toBe('all')
    if (scope.kind === 'all') {
      expect(scope.agents).toHaveLength(3)
    }
  })

  it('index 1 = first agent', () => {
    const scope = getSelectionScope(1, agents)
    expect(scope.kind).toBe('single')
    if (scope.kind === 'single') {
      expect(scope.agent.name).toBe('arthur')
    }
  })

  it('index 3 = last agent', () => {
    const scope = getSelectionScope(3, agents)
    expect(scope.kind).toBe('single')
    if (scope.kind === 'single') {
      expect(scope.agent.name).toBe('seo-geo')
    }
  })

  it('out of range = all', () => {
    const scope = getSelectionScope(99, agents)
    expect(scope.kind).toBe('all')
  })

  it('empty agents = all with empty list', () => {
    const scope = getSelectionScope(0, [])
    expect(scope.kind).toBe('all')
    if (scope.kind === 'all') {
      expect(scope.agents).toHaveLength(0)
    }
  })
})
