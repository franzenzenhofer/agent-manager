export type AgentType = 'claude' | 'codex' | 'gemini'
export type AgentStatus = 'active' | 'idle' | 'stopped' | 'error'
export type ColorMode = 'unique' | 'project' | 'status' | 'type'
export type ViewMode = 'flat' | 'group-project' | 'group-status' | 'group-type' | 'summary'

export type AgentActivity =
  | { readonly kind: 'idle' }
  | { readonly kind: 'tool-use'; readonly toolName: string; readonly target: string }
  | { readonly kind: 'thinking' }
  | { readonly kind: 'waiting-input' }
  | { readonly kind: 'unknown' }

export type AgentBasic = {
  readonly pid: number
  readonly tty: string
  readonly name: string
  readonly colorHex: string
  readonly status: AgentStatus
  readonly cwd: string
  readonly projectName: string
  readonly agentType: AgentType
  readonly cpuPercent: number
  readonly memoryMB: number
}

export type AgentSnapshot = AgentBasic & {
  readonly tty: string
  readonly sessionId: string | null
  readonly gitBranch: string | null
  readonly startedAt: Date
  readonly lastActiveAt: Date
  readonly activity: AgentActivity
  readonly toolHistory: readonly ToolEntry[]
  readonly filesChanged: readonly FileChange[]
  readonly lastMessage: string | null
  readonly version: string | null
}

export type ToolEntry = {
  readonly timestamp: Date
  readonly tool: string
  readonly target: string
  readonly durationMs?: number
}

export type FileChange = {
  readonly path: string
  readonly status: 'M' | 'A' | 'D'
  readonly additions: number
  readonly deletions: number
}

export type AgentProcess = {
  readonly pid: number
  readonly tty: string
  readonly cpuPercent: number
  readonly memoryMB: number
  readonly command: string
  readonly agentType: AgentType
}
