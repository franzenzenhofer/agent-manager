import { useState, useCallback } from 'react'
import { useInput } from 'ink'

type KeyboardState = {
  readonly selectedIndex: number
  readonly showHelp: boolean
}

export function useKeyboard(
  agentCount: number,
  onQuit: () => void,
): KeyboardState {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showHelp, setShowHelp] = useState(false)

  const clamp = useCallback(
    (n: number) => Math.max(0, Math.min(n, agentCount - 1)),
    [agentCount],
  )

  const isActive = process.stdin.isTTY === true

  useInput((input, key) => {
    if (input === 'q') { onQuit(); return }
    if (input === '?') { setShowHelp((h) => !h); return }
    if (input === 'j' || key.downArrow) setSelectedIndex((i) => clamp(i + 1))
    if (input === 'k' || key.upArrow) setSelectedIndex((i) => clamp(i - 1))
    if (input === 'g') setSelectedIndex(0)
    if (input === 'G') setSelectedIndex(clamp(agentCount - 1))

    const num = parseInt(input, 10)
    if (num >= 1 && num <= 9) setSelectedIndex(clamp(num - 1))
  }, { isActive })

  return { selectedIndex, showHelp }
}
