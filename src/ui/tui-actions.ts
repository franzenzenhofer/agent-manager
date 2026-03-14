import { switchToTab, getCurrentTabTitle, switchToTitle } from '../control/tab-switcher.js'
import { stopAgent } from '../control/agent-stopper.js'
import { paintColorsOnly, nameTerminal, unpaintTerminal } from '../identity/tty-painter.js'
import { generateSubtleBg } from '../identity/color-subtle.js'
import { detectTerminalBg } from '../identity/terminal-bg.js'
import { loadLastTab, saveLastTab } from '../control/switch-history.js'
import { join } from 'node:path'
import { homedir } from 'node:os'
import type { AgentBasic } from '../types/agent.js'
import type { KeyAction } from './hooks/key-actions.js'

const HISTORY = join(homedir(), '.agent-manager', 'last-tab.json')

type SetMsg = (msg: string) => void

export async function handleTuiAction(
  action: KeyAction,
  agents: readonly AgentBasic[],
  selectedIndex: number,
  setMessage: SetMsg,
): Promise<void> {
  const agent = agents[selectedIndex]
  if (!agent && action !== 'paint' && action !== 'name-tabs' && action !== 'unpaint' && action !== 'switch-back') return

  if (action === 'switch-to' && agent) {
    const cur = await getCurrentTabTitle()
    if (cur) saveLastTab(HISTORY, cur)
    const ok = await switchToTab(agent.tty, agent.name)
    setMessage(ok ? `Switched to ${agent.name}` : 'Switch failed. Run: agent-manager name first')
  }
  if (action === 'switch-back') {
    const prev = loadLastTab(HISTORY)
    if (!prev) { setMessage('No previous tab'); return }
    await switchToTitle(prev)
    setMessage(`Back to ${prev}`)
  }
  if (action === 'stop-agent' && agent) {
    stopAgent(agent.pid)
    setMessage(`Stopped ${agent.name} (PID ${agent.pid})`)
  }
  if (action === 'paint') {
    const baseBg = await detectTerminalBg()
    const seen = new Set<string>()
    let count = 0
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i]
      if (!a || a.tty === '??' || seen.has(a.tty)) continue
      seen.add(a.tty)
      paintColorsOnly(a.tty, generateSubtleBg(i, baseBg))
      count++
    }
    setMessage(`Painted ${count} tabs`)
  }
  if (action === 'name-tabs') {
    const seen = new Set<string>()
    let count = 0
    for (const a of agents) {
      if (a.tty === '??' || seen.has(a.tty)) continue
      seen.add(a.tty)
      nameTerminal(a.tty, a.name, a.agentType)
      count++
    }
    setMessage(`Named ${count} tabs`)
  }
  if (action === 'unpaint') {
    for (const a of agents) {
      if (a.tty !== '??') unpaintTerminal(a.tty)
    }
    setMessage('Reset all tabs')
  }
}
