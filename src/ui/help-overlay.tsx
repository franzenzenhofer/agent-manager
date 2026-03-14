import React from 'react'
import { Box, Text } from 'ink'

const HELP = [
  ['j/k ↑/↓', 'Navigate list'],
  ['g/G', 'Jump first/last'],
  ['1-9', 'Jump to agent N'],
  ['s', 'Switch to selected tab'],
  ['b', 'Switch back (like cd -)'],
  ['x', 'Stop selected agent'],
  ['p', 'Paint tab colors'],
  ['n', 'Name all tabs'],
  ['u', 'Unpaint (reset)'],
  ['/', 'Filter agents'],
  ['Esc', 'Exit filter'],
  ['?', 'Toggle this help'],
  ['q', 'Quit'],
]

export function HelpOverlay(): React.ReactElement {
  return (
    <Box flexDirection="column" borderStyle="round" padding={1}>
      <Text bold>Keybindings</Text>
      <Text dimColor>{'─'.repeat(30)}</Text>
      {HELP.map(([key, desc]) => (
        <Text key={key}> <Text bold>{(key ?? '').padEnd(10)}</Text> {desc}</Text>
      ))}
    </Box>
  )
}
