import type { AgentStatus, AgentType } from './agent.js'

export type FleetStats = {
  readonly total: number
  readonly byStatus: Record<AgentStatus, number>
  readonly byType: Record<AgentType, number>
  readonly byProject: ReadonlyMap<string, number>
  readonly totalCpuPercent: number
  readonly totalMemoryMB: number
}
