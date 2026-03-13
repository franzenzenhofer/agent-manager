import React from 'react'
import { Box, Text } from 'ink'

const HELP_LINES = [
  'j/k or ↑/↓   Navigate list',
  'g/G           Jump to first/last',
  '1-9           Jump to agent N',
  'q             Quit (agents keep running)',
  '?             Toggle this help',
  '',
  'Ctrl+r        Force refresh',
]

export function HelpOverlay(): React.ReactElement {
  return (
    <Box flexDirection="column" borderStyle="round" padding={1}>
      <Text bold>Keybindings</Text>
      <Text dimColor>{'─'.repeat(30)}</Text>
      {HELP_LINES.map((line, i) => (
        <Text key={i}>{line}</Text>
      ))}
    </Box>
  )
}
