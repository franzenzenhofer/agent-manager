import React from 'react'
import { Box, Text } from 'ink'
import type { AgentBasic } from '../types/agent.js'

type AgentRowProps = {
  readonly agent: AgentBasic
  readonly index: number
  readonly isSelected: boolean
  readonly toolBadge: string
}

function statusDot(status: string, color: string): React.ReactElement {
  if (status === 'active') return <Text color={color}>●</Text>
  if (status === 'idle') return <Text dimColor>◐</Text>
  if (status === 'error') return <Text color="red">✖</Text>
  return <Text dimColor>○</Text>
}

export function AgentRow({ agent, index, isSelected, toolBadge }: AgentRowProps): React.ReactElement {
  const cursor = isSelected ? '▸' : ' '
  const nameText = agent.name.padEnd(12).slice(0, 12)
  const badge = toolBadge.padStart(4)

  return (
    <Box>
      <Text>{cursor} </Text>
      <Text dimColor>{index + 1} </Text>
      {statusDot(agent.status, agent.colorHex)}
      <Text> </Text>
      <Text bold color={isSelected ? undefined : agent.colorHex}>{nameText}</Text>
      <Text> </Text>
      <Text dimColor>{badge}</Text>
    </Box>
  )
}
