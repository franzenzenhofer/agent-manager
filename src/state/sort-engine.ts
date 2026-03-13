import type { AgentBasic } from '../types/agent.js'

export type SortField = 'name' | 'cpu' | 'mem' | 'project' | 'status' | 'pid'

type Comparator = (a: AgentBasic, b: AgentBasic) => number

const COMPARATORS: Record<SortField, Comparator> = {
  name: (a, b) => a.name.localeCompare(b.name),
  cpu: (a, b) => a.cpuPercent - b.cpuPercent,
  mem: (a, b) => a.memoryMB - b.memoryMB,
  project: (a, b) => a.projectName.localeCompare(b.projectName),
  status: (a, b) => a.status.localeCompare(b.status),
  pid: (a, b) => a.pid - b.pid,
}

export function sortAgents(
  agents: readonly AgentBasic[],
  field: SortField,
  descending: boolean,
): readonly AgentBasic[] {
  const comparator = COMPARATORS[field]
  const direction = descending ? -1 : 1
  return [...agents].sort((a, b) => comparator(a, b) * direction)
}
