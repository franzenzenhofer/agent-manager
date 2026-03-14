import React from 'react'
import { Box, Text } from 'ink'
import type { AgentBasic } from '../types/agent.js'
import { AgentRow } from './agent-row.js'
import { AgentDetail } from './agent-detail.js'

type DashboardProps = {
  readonly agents: readonly AgentBasic[]
  readonly selectedIndex: number
  readonly toolBadges: ReadonlyMap<number, string>
}

function AllTabsRow({ isSelected }: { readonly isSelected: boolean }): React.ReactElement {
  return (
    <Box>
      <Text>{isSelected ? '▸' : ' '} </Text>
      <Text bold color={isSelected ? 'white' : 'gray'}>{'★ All Tabs'.padEnd(16)}</Text>
      <Text dimColor>     </Text>
    </Box>
  )
}

export function Dashboard({ agents, selectedIndex, toolBadges }: DashboardProps): React.ReactElement {
  const isAllSelected = selectedIndex === 0
  const agentIdx = selectedIndex - 1
  const selected = isAllSelected ? undefined : agents[agentIdx]
  const badge = (pid: number): string => toolBadges.get(pid) ?? 'Idle'

  return (
    <Box flexDirection="row" flexGrow={1}>
      <Box flexDirection="column" width="35%" borderStyle="single">
        <AllTabsRow isSelected={isAllSelected} />
        {agents.map((agent, i) => (
          <AgentRow
            key={`${agent.pid}-${i}`}
            agent={agent}
            index={i + 1}
            isSelected={i + 1 === selectedIndex}
            toolBadge={badge(agent.pid)}
          />
        ))}
      </Box>
      <Box flexDirection="column" flexGrow={1} borderStyle="single">
        {isAllSelected ? (
          <Box flexDirection="column" paddingLeft={1}>
            <Text bold color="white">All Tabs</Text>
            <Text dimColor>{'─'.repeat(36)}</Text>
            <Text>  {agents.length} agents</Text>
            <Text>  p paint  n name  u unpaint  x stop all</Text>
          </Box>
        ) : selected ? (
          <AgentDetail agent={selected} toolBadge={badge(selected.pid)} />
        ) : null}
      </Box>
    </Box>
  )
}
