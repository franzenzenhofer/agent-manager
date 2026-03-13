import type { AgentBasic, AgentStatus, AgentType } from '../types/agent.js'
import type { FleetStats } from '../types/fleet-stats.js'

function emptyStatusRecord(): Record<AgentStatus, number> {
  return { active: 0, idle: 0, stopped: 0, error: 0 }
}

function emptyTypeRecord(): Record<AgentType, number> {
  return { claude: 0, codex: 0, gemini: 0 }
}

export function computeFleetStats(agents: readonly AgentBasic[]): FleetStats {
  const byStatus = emptyStatusRecord()
  const byType = emptyTypeRecord()
  const projectMap = new Map<string, number>()
  let totalCpu = 0
  let totalMem = 0

  for (const agent of agents) {
    byStatus[agent.status]++
    byType[agent.agentType]++
    projectMap.set(agent.projectName, (projectMap.get(agent.projectName) ?? 0) + 1)
    totalCpu += agent.cpuPercent
    totalMem += agent.memoryMB
  }

  return {
    total: agents.length,
    byStatus,
    byType,
    byProject: projectMap,
    totalCpuPercent: totalCpu,
    totalMemoryMB: totalMem,
  }
}
