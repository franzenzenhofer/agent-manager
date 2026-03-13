import React from 'react'
import { Box, Text, useApp } from 'ink'
import { useAgents } from './ui/hooks/use-agents.js'
import { useKeyboard } from './ui/hooks/use-keyboard.js'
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

  if (loading) {
    return <Text>Discovering agents...</Text>
  }

  if (showHelp) {
    return <HelpOverlay />
  }

  return (
    <Box flexDirection="column">
      <Header total={stats.total} byStatus={stats.byStatus} viewLabel="flat" />
      <Dashboard agents={agents} selectedIndex={selectedIndex} toolBadges={new Map()} />
      <StatusBar />
    </Box>
  )
}
