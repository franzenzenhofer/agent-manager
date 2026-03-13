import type { AgentProcess, AgentType } from '../types/agent.js'

export function parsePgrepOutput(output: string): readonly number[] {
  return output
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map(Number)
    .filter((n) => !Number.isNaN(n))
}

function detectAgentType(command: string): AgentType | null {
  if (command.includes('--chrome-native-host')) return null
  if (command.includes('shell-snapshots')) return null
  if (command.includes('/bin/zsh')) return null
  if (command.includes('codex')) return 'codex'
  if (command.includes('claude')) return 'claude'
  if (command.includes('gemini')) return 'gemini'
  return null
}

function parsePsLine(line: string): AgentProcess | null {
  const trimmed = line.trim()
  if (trimmed.length === 0) return null

  // ps aux format: USER PID %CPU %MEM VSZ RSS TT STAT STARTED TIME COMMAND...
  const parts = trimmed.split(/\s+/)
  if (parts.length < 11) return null

  const pid = Number(parts[1])
  const cpuPercent = Number(parts[2])
  const rssKB = Number(parts[5])
  const tty = parts[6] ?? '??'

  if (Number.isNaN(pid) || Number.isNaN(cpuPercent) || Number.isNaN(rssKB)) {
    return null
  }

  const command = parts.slice(10).join(' ')
  const agentType = detectAgentType(command)
  if (agentType === null) return null

  return {
    pid,
    tty,
    cpuPercent,
    memoryMB: Math.round(rssKB / 1024),
    command,
    agentType,
  }
}

export function parsePsOutput(output: string): readonly AgentProcess[] {
  return output
    .split('\n')
    .map(parsePsLine)
    .filter((p): p is AgentProcess => p !== null)
}
