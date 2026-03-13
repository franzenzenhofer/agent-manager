import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const TTY_RE = /\s(ttys\d+)\s/

export function parseTtyToTabIndex(psOutput: string): Map<string, number> {
  const map = new Map<string, number>()
  const lines = psOutput.split('\n').filter((l) => l.includes('login'))
  let index = 1
  for (const line of lines) {
    const match = TTY_RE.exec(line)
    const tty = match?.[1]
    if (tty && !map.has(tty)) {
      map.set(tty, index++)
    }
  }
  return map
}

export function buildSwitchScript(tabIndex: number): string {
  if (tabIndex >= 1 && tabIndex <= 9) {
    return [
      'tell application "Ghostty" to activate',
      'delay 0.1',
      'tell application "System Events"',
      `  keystroke "${tabIndex}" using command down`,
      'end tell',
    ].join('\n')
  }
  return 'tell application "Ghostty" to activate'
}

export function buildAppleScript(_tty: string): string {
  return buildSwitchScript(1)
}

async function getTabMap(): Promise<Map<string, number>> {
  try {
    const { stdout } = await execFileAsync('ps', [
      '-eo', 'pid,ppid,tty,lstart,command',
    ], { timeout: 3000 })
    const loginLines = stdout.split('\n')
      .filter((l) => l.includes('/usr/bin/login') && l.includes('franzenzenhofer'))
      .join('\n')
    return parseTtyToTabIndex(loginLines)
  } catch {
    return new Map()
  }
}

export async function switchToTab(tty: string): Promise<boolean> {
  const tabMap = await getTabMap()
  const tabIndex = tabMap.get(tty)
  if (!tabIndex) return false
  const script = buildSwitchScript(tabIndex)
  try {
    await execFileAsync('osascript', ['-e', script], { timeout: 3000 })
    return true
  } catch {
    return false
  }
}
