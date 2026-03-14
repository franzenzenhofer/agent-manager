import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

export function buildMenuClickScript(menuItemName: string): string {
  const safe = menuItemName.replace(/"/g, '\\"')
  return [
    'tell application "Ghostty" to activate',
    'delay 0.1',
    'tell application "System Events"',
    '  tell process "Ghostty"',
    `    click menu item "${safe}" of menu "Window" of menu bar 1`,
    '  end tell',
    'end tell',
  ].join('\n')
}

async function runOsascript(script: string): Promise<string> {
  try {
    const { stdout } = await execFileAsync('osascript', ['-e', script], { timeout: 5000 })
    return stdout.trim()
  } catch {
    return ''
  }
}

async function getWindowMenuItems(): Promise<readonly string[]> {
  const script = [
    'tell application "System Events"',
    '  tell process "Ghostty"',
    '    return name of every menu item of menu "Window" of menu bar 1',
    '  end tell',
    'end tell',
  ].join('\n')
  const result = await runOsascript(script)
  return result.split(', ').filter((s) => s !== 'missing value')
}

export async function getCurrentTabTitle(): Promise<string | null> {
  const r = await runOsascript(
    'tell application "System Events" to tell process "Ghostty" to get name of front window',
  )
  return r.length > 0 ? r : null
}

export async function switchToTab(_tty: string, name?: string): Promise<boolean> {
  if (!name) return false
  const items = await getWindowMenuItems()
  const target = items.find((item) => item.startsWith(`[${name}]`))
  if (!target) return false
  await runOsascript(buildMenuClickScript(target))
  return true
}

export async function switchToTitle(title: string): Promise<boolean> {
  const items = await getWindowMenuItems()
  const target = items.find((item) => item === title)
  if (!target) return false
  await runOsascript(buildMenuClickScript(target))
  return true
}
