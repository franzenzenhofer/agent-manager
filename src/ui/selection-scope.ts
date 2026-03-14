import type { AgentBasic } from '../types/agent.js'

export type SelectionScope =
  | { readonly kind: 'all'; readonly agents: readonly AgentBasic[] }
  | { readonly kind: 'single'; readonly agent: AgentBasic }

export function getSelectionScope(
  selectedIndex: number,
  agents: readonly AgentBasic[],
): SelectionScope {
  if (selectedIndex === 0 || selectedIndex > agents.length) {
    return { kind: 'all', agents }
  }
  const agent = agents[selectedIndex - 1]
  if (!agent) return { kind: 'all', agents }
  return { kind: 'single', agent }
}
