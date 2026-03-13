import type { AgentBasic, AgentStatus, AgentType } from '../types/agent.js'

export type FilterPredicate = (agent: AgentBasic) => boolean

const STATUS_VALUES = new Set<string>(['active', 'idle', 'error', 'stopped'])
const TYPE_VALUES = new Set<string>(['claude', 'codex', 'gemini'])
const CPU_PATTERN = /^cpu>(\d+)$/
const MEM_PATTERN = /^mem>(\d+)$/

function parseSingle(token: string): FilterPredicate {
  if (token === '') return () => true
  if (STATUS_VALUES.has(token)) return (a) => a.status === (token as AgentStatus)
  if (TYPE_VALUES.has(token)) return (a) => a.agentType === (token as AgentType)

  const cpuMatch = CPU_PATTERN.exec(token)
  if (cpuMatch) {
    const threshold = Number(cpuMatch[1])
    return (a) => a.cpuPercent > threshold
  }

  const memMatch = MEM_PATTERN.exec(token)
  if (memMatch) {
    const threshold = Number(memMatch[1])
    return (a) => a.memoryMB > threshold
  }

  const lower = token.toLowerCase()
  return (a) =>
    a.name.toLowerCase().includes(lower) ||
    a.projectName.toLowerCase().includes(lower)
}

export function parseFilter(expr: string): FilterPredicate {
  const trimmed = expr.trim()
  if (trimmed === '') return () => true

  const predicates = trimmed.split(',').map((t) => parseSingle(t.trim()))
  return (agent) => predicates.every((p) => p(agent))
}

export function applyFilter(
  agents: readonly AgentBasic[],
  filter: FilterPredicate,
): readonly AgentBasic[] {
  return agents.filter(filter)
}
