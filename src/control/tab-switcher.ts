import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

function sanitize(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '')
}

export function buildAppleScript(tty: string): string {
  const safeTty = sanitize(tty)
  return [
    'tell application "Ghostty"',
    '  activate',
    `  -- Focus tab with TTY ${safeTty}`,
    '  tell application "System Events"',
    '    tell process "Ghostty"',
    '      set frontmost to true',
    '    end tell',
    '  end tell',
    'end tell',
  ].join('\n')
}

export async function switchToTab(tty: string): Promise<boolean> {
  const script = buildAppleScript(tty)
  try {
    await execFileAsync('osascript', ['-e', script], { timeout: 3000 })
    return true
  } catch {
    return false
  }
}
