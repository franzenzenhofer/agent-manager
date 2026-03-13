import React from 'react'
import { Box, Text } from 'ink'
import type { AgentStatus } from '../types/agent.js'

type HeaderProps = {
  readonly total: number
  readonly byStatus: Record<AgentStatus, number>
  readonly viewLabel: string
}

export function Header({ total, byStatus, viewLabel }: HeaderProps): React.ReactElement {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return (
    <Box>
      <Text bold> Agent Manager </Text>
      <Text dimColor>{'─'.repeat(10)}</Text>
      <Text> {total} agents </Text>
      <Text dimColor>──</Text>
      <Text color="green"> {byStatus.active}</Text>
      <Text color="yellow"> {byStatus.idle}</Text>
      {byStatus.error > 0 && <Text color="red"> {byStatus.error}</Text>}
      <Text dimColor> ── {viewLabel} ── {time}</Text>
    </Box>
  )
}
