import type { AgentBasic } from '../types/agent.js'

const MAX_PROJECT_LEN = 24

type Column = {
  readonly header: string
  width: number
  readonly align: 'left' | 'right'
  readonly value: (a: AgentBasic) => string
}

function buildColumns(agents: readonly AgentBasic[]): readonly Column[] {
  const cols: Column[] = [
    { header: 'PID', align: 'right', width: 0, value: (a) => String(a.pid) },
    { header: 'NAME', align: 'left', width: 0, value: (a) => a.name },
    { header: 'PROJECT', align: 'left', width: 0, value: (a) => truncate(a.cwd, MAX_PROJECT_LEN) },
    { header: 'STATUS', align: 'left', width: 0, value: (a) => a.status },
    { header: 'CPU', align: 'right', width: 0, value: (a) => `${a.cpuPercent.toFixed(1)}%` },
    { header: 'MEM', align: 'right', width: 0, value: (a) => `${Math.round(a.memoryMB)}MB` },
  ]
  for (const col of cols) {
    const maxVal = agents.reduce((mx, a) => Math.max(mx, col.value(a).length), 0)
    col.width = Math.max(col.header.length, maxVal)
  }
  return cols
}

function truncate(s: string, max: number): string {
  return s.length <= max ? s : s.slice(0, max - 1) + '\u2026'
}

function pad(s: string, width: number, align: 'left' | 'right'): string {
  return align === 'right' ? s.padStart(width) : s.padEnd(width)
}

function formatRow(cols: readonly Column[], valueFn: (c: Column) => string): string {
  return cols.map((c) => pad(valueFn(c), c.width, c.align)).join('  ')
}

export function formatAgentTable(agents: readonly AgentBasic[]): string {
  const cols = buildColumns(agents)
  const header = formatRow(cols, (c) => c.header)
  const rows = agents.map((a) => formatRow(cols, (c) => c.value(a)))
  return [header, ...rows].join('\n')
}

export function formatAgentStatus(agent: AgentBasic): string {
  const cpu = `${agent.cpuPercent.toFixed(1)}% CPU`
  const mem = `${Math.round(agent.memoryMB)}MB`
  return `${agent.name} (PID ${agent.pid}) ${agent.status} ${cpu} ${mem}`
}
