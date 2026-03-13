import type { AgentActivity, AgentProcess, AgentType } from './agent.js'

export type CLIAdapter = {
  readonly type: AgentType
  readonly processPattern: RegExp
  discover(): Promise<readonly AgentProcess[]>
  parseActivity(cwd: string): Promise<AgentActivity>
  getSessionId(pid: number): Promise<string | null>
}
