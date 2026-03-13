import type { AgentBasic } from '../types/agent.js'

export function formatAgentsJson(agents: readonly AgentBasic[]): string {
  return JSON.stringify(agents, null, 2)
}

export function formatAgentJson(agent: AgentBasic): string {
  return JSON.stringify(agent, null, 2)
}

export function formatCountJson(counts: Record<string, number>): string {
  return JSON.stringify(counts, null, 2)
}
