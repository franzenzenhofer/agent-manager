import { describe, it, expect } from 'vitest'
import type { AgentBasic } from '../../src/types/agent.js'
import { formatAgentsJson, formatAgentJson, formatCountJson } from '../../src/output/json-formatter.js'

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

describe('formatAgentsJson', () => {
  it('returns "[]" for empty array', () => {
    expect(formatAgentsJson([])).toBe('[]')
  })

  it('formats single agent as valid JSON with all fields', () => {
    const parsed = JSON.parse(formatAgentsJson([mockAgent()])) as AgentBasic[]
    expect(parsed).toHaveLength(1)
    const first = parsed[0]
    expect(first).toBeDefined()
    expect(first?.pid).toBe(1000)
    expect(first?.name).toBe('test')
    expect(first?.status).toBe('active')
    expect(first?.agentType).toBe('claude')
  })

  it('uses 2-space indent', () => {
    const result = formatAgentsJson([mockAgent()])
    expect(result).toContain('\n  ')
  })

  it('output is valid JSON', () => {
    const agents = [mockAgent({ pid: 1 }), mockAgent({ pid: 2 })]
    expect(() => JSON.parse(formatAgentsJson(agents))).not.toThrow()
  })
})

describe('formatAgentJson', () => {
  it('formats single agent as valid JSON', () => {
    const agent = mockAgent({ pid: 42, name: 'solo' })
    const result = formatAgentJson(agent)
    const parsed = JSON.parse(result) as AgentBasic
    expect(parsed.pid).toBe(42)
    expect(parsed.name).toBe('solo')
  })

  it('uses 2-space indent', () => {
    const result = formatAgentJson(mockAgent())
    expect(result).toContain('\n  ')
  })
})

describe('formatCountJson', () => {
  it('formats status breakdown', () => {
    const counts = { active: 3, idle: 1, stopped: 0, error: 0 }
    const result = formatCountJson(counts)
    const parsed = JSON.parse(result) as Record<string, number>
    expect(parsed.active).toBe(3)
    expect(parsed.idle).toBe(1)
  })

  it('uses 2-space indent', () => {
    const result = formatCountJson({ a: 1 })
    expect(result).toContain('\n  ')
  })
})
