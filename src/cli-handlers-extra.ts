import { join } from 'node:path'
import { homedir } from 'node:os'
import { buildAgentBasics } from './state/agent-builder.js'
import { formatAgentJson } from './output/json-formatter.js'
import { formatAgentStatus } from './output/text-formatter.js'
import { switchToTab, switchToTitle, getCurrentTabTitle } from './control/tab-switcher.js'
import { stopAgent } from './control/agent-stopper.js'
import { parseFilter, applyFilter } from './state/filter-engine.js'
import { loadLastTab, saveLastTab } from './control/switch-history.js'
import type { AgentBasic } from './types/agent.js'

const HISTORY_PATH = join(homedir(), '.agent-manager', 'last-tab.json')

function findAgent(agents: readonly AgentBasic[], id: string): AgentBasic | undefined {
  const pid = parseInt(id, 10)
  if (!Number.isNaN(pid)) return agents.find((a) => a.pid === pid)
  return agents.find((a) => a.name === id)
}

export async function handleStatus(id: string, opts: { json?: boolean }): Promise<void> {
  const agents = await buildAgentBasics()
  const agent = findAgent(agents, id)
  if (!agent) { process.stderr.write(`Agent not found: ${id}\n`); process.exit(4) }
  process.stdout.write((opts.json ? formatAgentJson(agent) : formatAgentStatus(agent)) + '\n')
}

export async function handleSwitch(id: string, opts: { back?: boolean }): Promise<void> {
  if (opts.back) {
    const prev = loadLastTab(HISTORY_PATH)
    if (!prev) { process.stderr.write('No previous tab\n'); process.exit(1) }
    const ok = await switchToTitle(prev)
    if (!ok) process.stderr.write(`Could not find tab: ${prev}\n`)
    return
  }
  const agents = await buildAgentBasics()
  const agent = findAgent(agents, id)
  if (!agent) { process.stderr.write(`Agent not found: ${id}\n`); process.exit(4) }
  if (agent.tty === '??') { process.stderr.write('Agent has no TTY\n'); process.exit(5) }
  const current = await getCurrentTabTitle()
  if (current) saveLastTab(HISTORY_PATH, current)
  const ok = await switchToTab(agent.tty, agent.name)
  if (!ok) process.stderr.write('Failed. Run: agent-manager name && agent-manager switch ' + id + '\n')
}

export async function handleStop(id: string, opts: { all?: boolean; filter?: string }): Promise<void> {
  const agents = await buildAgentBasics()
  if (opts.all) {
    for (const a of agents) stopAgent(a.pid)
    process.stdout.write(`Stopped ${agents.length} agents\n`)
    return
  }
  if (opts.filter) {
    const matched = applyFilter(agents, parseFilter(opts.filter))
    for (const a of matched) stopAgent(a.pid)
    process.stdout.write(`Stopped ${matched.length} agents\n`)
    return
  }
  const agent = findAgent(agents, id)
  if (!agent) { process.stderr.write(`Agent not found: ${id}\n`); process.exit(4) }
  stopAgent(agent.pid)
  process.stdout.write(`Stopped ${agent.name} (PID ${agent.pid})\n`)
}

export async function handleWatch(opts: { filter?: string }): Promise<void> {
  const poll = async (): Promise<void> => {
    const agents = await buildAgentBasics()
    const ts = new Date().toISOString()
    for (const a of agents) {
      if (opts.filter && !a.name.includes(opts.filter) && a.status !== opts.filter) continue
      process.stdout.write(JSON.stringify({ event: 'heartbeat', pid: a.pid, name: a.name, status: a.status, timestamp: ts }) + '\n')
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
