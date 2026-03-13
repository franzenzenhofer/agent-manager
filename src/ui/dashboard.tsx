import React from 'react'
import { Box } from 'ink'
import type { AgentBasic } from '../types/agent.js'
import { AgentRow } from './agent-row.js'
import { AgentDetail } from './agent-detail.js'

type DashboardProps = {
  readonly agents: readonly AgentBasic[]
  readonly selectedIndex: number
  readonly toolBadges: ReadonlyMap<number, string>
}

export function Dashboard({ agents, selectedIndex, toolBadges }: DashboardProps): React.ReactElement {
  const selected = agents[selectedIndex]
  const badge = (pid: number): string => toolBadges.get(pid) ?? 'Idle'

  return (
    <Box flexDirection="row" minHeight={15}>
      <Box flexDirection="column" width={28} borderStyle="single">
        {agents.map((agent, i) => (
          <AgentRow
            key={`${agent.pid}-${i}`}
            agent={agent}
            index={i}
            isSelected={i === selectedIndex}
            toolBadge={badge(agent.pid)}
          />
        ))}
      </Box>
      <Box flexDirection="column" width={48} borderStyle="single">
        {selected ? (
          <AgentDetail agent={selected} toolBadge={badge(selected.pid)} />
        ) : null}
      </Box>
    </Box>
  )
}
