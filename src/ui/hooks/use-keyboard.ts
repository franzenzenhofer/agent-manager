import { useState, useCallback } from 'react'
import { useInput } from 'ink'
import { parseKeyAction } from './key-actions.js'
import type { InputMode, KeyAction } from './key-actions.js'

type KeyboardState = {
  readonly selectedIndex: number
  readonly showHelp: boolean
  readonly mode: InputMode
  readonly filterText: string
  readonly lastAction: KeyAction
}

type ActionCallback = (action: KeyAction, input: string) => void

export function useKeyboard(
  agentCount: number,
  onAction: ActionCallback,
): KeyboardState {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showHelp, setShowHelp] = useState(false)
  const [mode, setMode] = useState<InputMode>('normal')
  const [filterText, setFilterText] = useState('')
  const [lastAction, setLastAction] = useState<KeyAction>('none')

  const clamp = useCallback(
    (n: number) => Math.max(0, Math.min(n, Math.max(0, agentCount - 1))),
    [agentCount],
  )

  useInput((input, key) => {
    const action = parseKeyAction(input, key, mode)
    setLastAction(action)

    if (action === 'quit') { onAction('quit', ''); return }
    if (action === 'toggle-help') { setShowHelp((h) => !h); return }
    if (action === 'nav-down') { setSelectedIndex((i) => clamp(i + 1)); return }
    if (action === 'nav-up') { setSelectedIndex((i) => clamp(i - 1)); return }
    if (action === 'nav-top') { setSelectedIndex(0); return }
    if (action === 'nav-bottom') { setSelectedIndex(clamp(agentCount - 1)); return }
    if (action === 'nav-to') { setSelectedIndex(clamp(parseInt(input, 10) - 1)); return }
    if (action === 'enter-filter') { setMode('filter'); setFilterText(''); return }
    if (action === 'exit-filter') { setMode('normal'); return }
    if (action === 'filter-input') { setFilterText((f) => f + input); return }
    if (action === 'filter-backspace') { setFilterText((f) => f.slice(0, -1)); return }

    onAction(action, input)
  }, { isActive: process.stdin.isTTY === true })

  return { selectedIndex, showHelp, mode, filterText, lastAction }
}
