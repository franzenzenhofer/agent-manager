export type InputMode = 'normal' | 'filter'

export type KeyAction =
  | 'quit' | 'toggle-help'
  | 'nav-up' | 'nav-down' | 'nav-top' | 'nav-bottom' | 'nav-to'
  | 'switch-to' | 'switch-back' | 'stop-agent'
  | 'paint' | 'name-tabs' | 'unpaint'
  | 'enter-filter' | 'exit-filter' | 'filter-input' | 'filter-backspace'
  | 'none'

type KeyMeta = { escape?: boolean; return?: boolean; backspace?: boolean; downArrow?: boolean; upArrow?: boolean }

const NORMAL_MAP: Record<string, KeyAction> = {
  q: 'quit', '?': 'toggle-help',
  j: 'nav-down', k: 'nav-up', g: 'nav-top', G: 'nav-bottom',
  s: 'switch-to', b: 'switch-back', x: 'stop-agent',
  p: 'paint', n: 'name-tabs', u: 'unpaint',
  '/': 'enter-filter',
}

export function parseKeyAction(input: string, key: KeyMeta, mode: InputMode): KeyAction {
  if (mode === 'filter') {
    if (key.escape || key.return) return 'exit-filter'
    if (key.backspace) return 'filter-backspace'
    if (input.length > 0) return 'filter-input'
    return 'none'
  }

  if (key.downArrow) return 'nav-down'
  if (key.upArrow) return 'nav-up'

  const mapped = NORMAL_MAP[input]
  if (mapped) return mapped

  const num = parseInt(input, 10)
  if (num >= 1 && num <= 9) return 'nav-to'
  return 'none'
}
