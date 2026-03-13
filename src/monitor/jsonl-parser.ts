type ContentBlock =
  | { readonly type: 'tool_use'; readonly name: string; readonly input: Record<string, unknown> }
  | { readonly type: 'text'; readonly text: string }
  | { readonly type: 'thinking'; readonly thinking: string }

type JsonlEvent = {
  readonly type: 'assistant' | 'user'
  readonly message: {
    readonly content: readonly ContentBlock[] | string
  }
}

export function tryParse(line: string): JsonlEvent | null {
  try {
    const parsed: unknown = JSON.parse(line)
    if (!isObject(parsed) || !('type' in parsed) || !('message' in parsed)) {
      return null
    }
    return parsed as JsonlEvent
  } catch {
    return null
  }
}

export function findToolUse(content: readonly ContentBlock[]): ContentBlock | undefined {
  return content.find((b) => b.type === 'tool_use')
}

export function findText(content: readonly ContentBlock[]): ContentBlock | undefined {
  return content.find((b) => b.type === 'text')
}

export function findThinking(content: readonly ContentBlock[]): ContentBlock | undefined {
  return content.find((b) => b.type === 'thinking')
}

export function extractTarget(input: Record<string, unknown>): string {
  const val = input['file_path'] ?? input['command'] ?? input['pattern'] ?? ''
  return String(val)
}

function isObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null
}
