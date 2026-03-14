import { buildAgentBasics } from './state/agent-builder.js'
import { parseFilter, applyFilter } from './state/filter-engine.js'
import { sortAgents } from './state/sort-engine.js'
import { formatAgentTable } from './output/text-formatter.js'
import { formatAgentsJson, formatCountJson } from './output/json-formatter.js'
import { computeFleetStats } from './state/fleet-stats.js'
import { paintColorsOnly, nameTerminal, unpaintTerminal } from './identity/tty-painter.js'
import { generateSubtleBg } from './identity/color-subtle.js'
import { detectTerminalBg } from './identity/terminal-bg.js'
import type { SortField } from './state/sort-engine.js'

type ListOpts = { json?: boolean; filter?: string; sort?: string; desc?: boolean; limit?: number; offset?: number }

export async function handleList(opts: ListOpts): Promise<void> {
  let agents = [...await buildAgentBasics()]
  if (opts.filter) agents = [...applyFilter(agents, parseFilter(opts.filter))]
  agents = [...sortAgents(agents, (opts.sort ?? 'name') as SortField, opts.desc ?? false)]
  if (opts.offset) agents = agents.slice(opts.offset)
  if (opts.limit) agents = agents.slice(0, opts.limit)
  process.stdout.write((opts.json ? formatAgentsJson(agents) : formatAgentTable(agents)) + '\n')
}

type CountOpts = { json?: boolean; byStatus?: boolean; byType?: boolean; byProject?: boolean }

export async function handleCount(opts: CountOpts): Promise<void> {
  const agents = await buildAgentBasics()
  const stats = computeFleetStats(agents)
  if (opts.byStatus) process.stdout.write(formatCountJson(stats.byStatus) + '\n')
  else if (opts.byType) process.stdout.write(formatCountJson(stats.byType) + '\n')
  else if (opts.json) process.stdout.write(JSON.stringify({ total: stats.total }) + '\n')
  else process.stdout.write(String(stats.total) + '\n')
}

export async function handlePaint(): Promise<void> {
  const agents = await buildAgentBasics()
  const baseBg = await detectTerminalBg()
  const seen = new Set<string>()
  for (let i = 0; i < agents.length; i++) {
    const agent = agents[i]
    if (!agent || agent.tty === '??' || seen.has(agent.tty)) continue
    seen.add(agent.tty)
    paintColorsOnly(agent.tty, generateSubtleBg(i, baseBg))
  }
}

export async function handleName(): Promise<void> {
  const agents = await buildAgentBasics()
  const seen = new Set<string>()
  for (const agent of agents) {
    if (agent.tty === '??' || seen.has(agent.tty)) continue
    seen.add(agent.tty)
    nameTerminal(agent.tty, agent.name, agent.agentType)
  }
}

export async function handleUnpaint(): Promise<void> {
  const agents = await buildAgentBasics()
  for (const agent of agents) {
    if (agent.tty !== '??') unpaintTerminal(agent.tty)
  }
}
