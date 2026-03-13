import type { AgentActivity, ToolEntry } from '../types/agent.js'
import { tryParse, findToolUse, findText, findThinking, extractTarget } from './jsonl-parser.js'

const MAX_MESSAGE_LENGTH = 200

export function detectActivity(jsonlLines: readonly string[]): AgentActivity {
  for (let i = jsonlLines.length - 1; i >= 0; i--) {
    const line = jsonlLines[i]
    if (line === undefined) continue
    const event = tryParse(line)
    if (event === null) continue

    if (event.type === 'user') return { kind: 'waiting-input' }
    if (event.type !== 'assistant' || !Array.isArray(event.message.content)) {
      return { kind: 'unknown' }
    }

    const content = event.message.content
    const tool = findToolUse(content)
    if (tool && tool.type === 'tool_use') {
      return { kind: 'tool-use', toolName: tool.name, target: extractTarget(tool.input) }
    }

    if (findThinking(content)) return { kind: 'thinking' }
    if (findText(content)) return { kind: 'idle' }
    return { kind: 'unknown' }
  }

  return { kind: 'unknown' }
}

export function extractToolHistory(
  jsonlLines: readonly string[],
  maxEntries: number,
): readonly ToolEntry[] {
  const entries: ToolEntry[] = []

  for (const line of jsonlLines) {
    const event = tryParse(line)
    if (event?.type !== 'assistant' || !Array.isArray(event.message.content)) continue

    const tool = findToolUse(event.message.content)
    if (tool && tool.type === 'tool_use') {
      entries.push({
        timestamp: new Date(),
        tool: tool.name,
        target: extractTarget(tool.input),
      })
    }
  }

  return entries.slice(-maxEntries)
}

export function extractLastMessage(
  jsonlLines: readonly string[],
): string | null {
  for (let i = jsonlLines.length - 1; i >= 0; i--) {
    const line = jsonlLines[i]
    if (line === undefined) continue
    const event = tryParse(line)
    if (event?.type !== 'assistant' || !Array.isArray(event.message.content)) continue

    const text = findText(event.message.content)
    if (text && text.type === 'text') {
      return text.text.slice(0, MAX_MESSAGE_LENGTH)
    }
  }

  return null
}
