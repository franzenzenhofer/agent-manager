import React from 'react'
import { Box, Text, useApp } from 'ink'
import { useAgents } from './ui/hooks/use-agents.js'
import { useKeyboard } from './ui/hooks/use-keyboard.js'
import { useTerminalSize } from './ui/hooks/use-terminal-size.js'
import { Header } from './ui/header.js'
import { Dashboard } from './ui/dashboard.js'
import { StatusBar } from './ui/status-bar.js'
import { HelpOverlay } from './ui/help-overlay.js'
import { computeFleetStats } from './state/fleet-stats.js'

export function App(): React.ReactElement {
  const { exit } = useApp()
  const { agents, loading } = useAgents()
  const { selectedIndex, showHelp } = useKeyboard(agents.length, exit)
  const stats = computeFleetStats(agents)
  const { columns, rows } = useTerminalSize()

  if (loading) {
    return (
      <Box width={columns} height={rows} alignItems="center" justifyContent="center">
        <Text>Discovering agents...</Text>
      </Box>
    )
  }

  if (showHelp) {
    return (
      <Box width={columns} height={rows}>
        <HelpOverlay />
      </Box>
    )
  }

  return (
    <Box flexDirection="column" width={columns} height={rows}>
      <Header total={stats.total} byStatus={stats.byStatus} viewLabel="flat" />
      <Box flexGrow={1}>
        <Dashboard agents={agents} selectedIndex={selectedIndex} toolBadges={new Map()} />
      </Box>
      <StatusBar />
    </Box>
  )
}
