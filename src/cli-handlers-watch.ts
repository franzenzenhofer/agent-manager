import { buildAgentBasics } from './state/agent-builder.js'
import type { AgentBasic } from './types/agent.js'

function findAgent(agents: readonly AgentBasic[], id: string): AgentBasic | undefined {
  const pid = parseInt(id, 10)
  if (!Number.isNaN(pid)) return agents.find((a) => a.pid === pid)
  return agents.find((a) => a.name === id)
}

export async function handleWatch(opts: { filter?: string }): Promise<void> {
  const poll = async (): Promise<void> => {
    const agents = await buildAgentBasics()
    const ts = new Date().toISOString()
    for (const a of agents) {
      if (opts.filter && !a.name.includes(opts.filter) && a.status !== opts.filter) continue
      process.stdout.write(JSON.stringify({
        event: 'heartbeat', pid: a.pid, name: a.name, status: a.status, timestamp: ts,
      }) + '\n')
    }
  }
  await poll()
  setInterval(() => void poll(), 3000)
}

export async function handleRename(oldName: string, _newName: string): Promise<void> {
  const agents = await buildAgentBasics()
  const agent = findAgent(agents, oldName)
  if (!agent) { process.stderr.write(`Agent not found: ${oldName}\n`); process.exit(4) }
  process.stderr.write('Rename not yet persisted (identity store integration pending)\n')
}
