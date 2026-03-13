import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

const execFileAsync = promisify(execFile)
const HEX_RE = /#([0-9a-fA-F]{6})/

export function parseGhosttyBackground(config: string): string | null {
  const line = config.split('\n').find((l) => l.trim().startsWith('background'))
  if (!line) return null
  const match = HEX_RE.exec(line)
  const hex = match?.[1]
  return hex ? `#${hex.toLowerCase()}` : null
}

function readGhosttyConfig(): string | null {
  try {
    return readFileSync(join(homedir(), '.config', 'ghostty', 'config'), 'utf-8')
  } catch {
    return null
  }
}

async function queryGhosttyBinary(): Promise<string | null> {
  try {
    const { stdout } = await execFileAsync(
      '/Applications/Ghostty.app/Contents/MacOS/ghostty',
      ['+show-config'], { timeout: 3000 },
    )
    return parseGhosttyBackground(stdout)
  } catch {
    return null
  }
}

export async function detectTerminalBg(): Promise<string> {
  // 1. Check user's ghostty config file
  const config = readGhosttyConfig()
  if (config) {
    const fromConfig = parseGhosttyBackground(config)
    if (fromConfig) return fromConfig
  }

  // 2. Query ghostty binary for effective config
  const fromBinary = await queryGhosttyBinary()
  if (fromBinary) return fromBinary

  // 3. Check COLORFGBG env (format: "fg;bg" where 0=dark, 15=light)
  const colorfgbg = process.env['COLORFGBG']
  if (colorfgbg) {
    const bg = parseInt(colorfgbg.split(';').pop() ?? '', 10)
    return bg > 7 ? '#f0f0f0' : '#1e1e1e'
  }

  // 4. Sensible fallback
  return '#1e1e1e'
}
