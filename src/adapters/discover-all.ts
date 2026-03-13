import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { AgentProcess } from '../types/agent.js'
import { parsePsOutput, parsePgrepOutput } from './process-scanner.js'

const execFileAsync = promisify(execFile)

async function runCommand(cmd: string, args: readonly string[]): Promise<string> {
  try {
    const { stdout } = await execFileAsync(cmd, [...args], { timeout: 5000 })
    return stdout
  } catch {
    return ''
  }
}

export async function discoverAgents(): Promise<readonly AgentProcess[]> {
  const pgrepOut = await runCommand('pgrep', ['-f', 'claude|codex|gemini'])
  const pids = parsePgrepOutput(pgrepOut)
  if (pids.length === 0) return []

  const pidList = pids.join(',')
  const psArgs = ['-p', pidList, '-o', 'user,pid,%cpu,%mem,vsz,rss,tty,stat,start,time,command']
  const psOut = await runCommand('ps', psArgs)
  return parsePsOutput(psOut)
}

export async function getCwd(pid: number): Promise<string | null> {
  const out = await runCommand('lsof', ['-a', '-d', 'cwd', '-p', String(pid), '-Fn'])
  const match = /\nn(.+)/.exec(out)
  return match?.[1] ?? null
}
