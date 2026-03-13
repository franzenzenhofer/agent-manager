import React from 'react'
import { Box, Text } from 'ink'
import type { AgentBasic } from '../types/agent.js'

type DetailProps = {
  readonly agent: AgentBasic
  readonly toolBadge: string
}

export function AgentDetail({ agent, toolBadge }: DetailProps): React.ReactElement {
  const shortCwd = agent.cwd.replace(/^\/Users\/[^/]+/, '~')

  return (
    <Box flexDirection="column" paddingLeft={1}>
      <Text bold color={agent.colorHex}>{agent.name}</Text>
      <Text dimColor>{'─'.repeat(36)}</Text>
      <Text>  {shortCwd}</Text>
      <Text>  PID: {agent.pid}  TTY: {agent.tty}</Text>
      <Text>  CPU: {agent.cpuPercent.toFixed(1)}%   Mem: {agent.memoryMB}MB</Text>
      <Text>  Type: {agent.agentType}  Status: {agent.status}</Text>
      <Text>  Tool: {toolBadge}</Text>
    </Box>
  )
}
