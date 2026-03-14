import React, { useCallback, useState } from 'react'
import { Box, Text, useApp } from 'ink'
import { useAgents } from './ui/hooks/use-agents.js'
import { useKeyboard } from './ui/hooks/use-keyboard.js'
import { useTerminalSize } from './ui/hooks/use-terminal-size.js'
import { Header } from './ui/header.js'
import { Dashboard } from './ui/dashboard.js'
import { StatusBar } from './ui/status-bar.js'
import { HelpOverlay } from './ui/help-overlay.js'
import { computeFleetStats } from './state/fleet-stats.js'
import { handleTuiAction } from './ui/tui-actions.js'
import type { KeyAction } from './ui/hooks/key-actions.js'

export function App(): React.ReactElement {
  const { exit } = useApp()
  const { agents, loading } = useAgents()
  const [message, setMessage] = useState('')

  const onAction = useCallback((action: KeyAction) => {
    if (action === 'quit') { exit(); return }
    void handleTuiAction(action, agents, kb.selectedIndex, setMessage)
  }, [agents, exit])

  const kb = useKeyboard(agents.length + 1, onAction)
  const stats = computeFleetStats(agents)
  const { columns, rows } = useTerminalSize()

  const filtered = kb.filterText
    ? agents.filter((a) => a.name.includes(kb.filterText) || a.projectName.includes(kb.filterText))
    : agents

  if (loading) {
    return <Box width={columns} height={rows} alignItems="center" justifyContent="center"><Text>Discovering agents...</Text></Box>
  }
  if (kb.showHelp) {
    return <Box width={columns} height={rows}><HelpOverlay /></Box>
  }

  return (
    <Box flexDirection="column" width={columns} height={rows}>
      <Header total={stats.total} byStatus={stats.byStatus} viewLabel={kb.mode === 'filter' ? `/${kb.filterText}` : 'flat'} />
      <Box flexGrow={1}><Dashboard agents={filtered} selectedIndex={kb.selectedIndex} toolBadges={new Map()} /></Box>
      {message ? <Text color="yellow">{message}</Text> : null}
      <StatusBar />
    </Box>
  )
}
