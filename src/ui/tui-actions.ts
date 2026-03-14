import { switchToTab, getCurrentTabTitle, switchToTitle } from '../control/tab-switcher.js'
import { stopAgent } from '../control/agent-stopper.js'
import { paintColorsOnly, nameTerminal, unpaintTerminal } from '../identity/tty-painter.js'
import { generateSubtleBg } from '../identity/color-subtle.js'
import { detectTerminalBg } from '../identity/terminal-bg.js'
import { loadLastTab, saveLastTab } from '../control/switch-history.js'
import { getSelectionScope } from './selection-scope.js'
import { join } from 'node:path'
import { homedir } from 'node:os'
import type { AgentBasic } from '../types/agent.js'
import type { KeyAction } from './hooks/key-actions.js'

const HISTORY = join(homedir(), '.agent-manager', 'last-tab.json')
type SetMsg = (msg: string) => void

function uniqueTabs(agents: readonly AgentBasic[]): readonly AgentBasic[] {
  const seen = new Set<string>()
  return agents.filter((a) => {
    if (a.tty === '??' || seen.has(a.tty)) return false
    seen.add(a.tty)
    return true
  })
}

export async function handleTuiAction(
  action: KeyAction, agents: readonly AgentBasic[],
  selectedIndex: number, setMessage: SetMsg,
): Promise<void> {
  const scope = getSelectionScope(selectedIndex, agents)

  if (action === 'switch-back') {
    const prev = loadLastTab(HISTORY)
    if (!prev) { setMessage('No previous tab'); return }
    await switchToTitle(prev)
    setMessage(`Back to ${prev}`)
    return
  }

  if (scope.kind === 'single') {
    const a = scope.agent
    if (action === 'switch-to') {
      nameTerminal(a.tty, a.name, a.agentType)
      const cur = await getCurrentTabTitle()
      if (cur) saveLastTab(HISTORY, cur)
      const ok = await switchToTab(a.tty, a.name)
      setMessage(ok ? `→ ${a.name}` : 'Failed. Try: agent-manager name first')
    }
    if (action === 'stop-agent') { stopAgent(a.pid); setMessage(`Stopped ${a.name}`) }
    if (action === 'paint') { const bg = await detectTerminalBg(); paintColorsOnly(a.tty, generateSubtleBg(selectedIndex, bg)); setMessage(`Painted ${a.name}`) }
    if (action === 'name-tabs') { nameTerminal(a.tty, a.name, a.agentType); setMessage(`Named ${a.name}`) }
    if (action === 'unpaint') { unpaintTerminal(a.tty); setMessage(`Reset ${a.name}`) }
    return
  }

  // scope.kind === 'all'
  const tabs = uniqueTabs(agents)
  if (action === 'switch-to') { setMessage('Select a specific agent to switch'); return }
  if (action === 'paint') {
    const bg = await detectTerminalBg()
    tabs.forEach((a, i) => paintColorsOnly(a.tty, generateSubtleBg(i, bg)))
    setMessage(`Painted ${tabs.length} tabs`)
  }
  if (action === 'name-tabs') {
    tabs.forEach((a) => nameTerminal(a.tty, a.name, a.agentType))
    setMessage(`Named ${tabs.length} tabs`)
  }
  if (action === 'unpaint') {
    tabs.forEach((a) => unpaintTerminal(a.tty))
    setMessage(`Reset ${tabs.length} tabs`)
  }
  if (action === 'stop-agent') {
    agents.forEach((a) => stopAgent(a.pid))
    setMessage(`Stopped ${agents.length} agents`)
  }
}
