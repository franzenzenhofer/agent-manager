import { basename } from 'node:path'
import { discoverAgents, getCwd } from '../adapters/discover-all.js'
import { generateAgentColor } from '../identity/color-generator.js'
import { generateName } from '../identity/auto-namer.js'
import type { AgentBasic, AgentStatus } from '../types/agent.js'

export async function buildAgentBasics(): Promise<readonly AgentBasic[]> {
  const processes = await discoverAgents()
  const names = new Set<string>()
  const agents: AgentBasic[] = []

  for (let i = 0; i < processes.length; i++) {
    const proc = processes[i]
    if (proc === undefined) continue
    const cwd = (await getCwd(proc.pid)) ?? '/'
    const projectName = basename(cwd)
    const name = generateName(cwd, names)
    names.add(name)
    agents.push({
      ...proc,
      name,
      colorHex: generateAgentColor(i),
      status: proc.cpuPercent > 1 ? 'active' : ('idle' as AgentStatus),
      cwd,
      projectName,
    })
  }
  return agents
}
