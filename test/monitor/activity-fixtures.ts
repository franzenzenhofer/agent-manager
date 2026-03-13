export const toolUseLine = JSON.stringify({
  type: 'assistant',
  message: {
    content: [
      { type: 'tool_use', name: 'Edit', input: { file_path: 'src/foo.ts' } },
    ],
  },
})

export const bashLine = JSON.stringify({
  type: 'assistant',
  message: {
    content: [
      { type: 'tool_use', name: 'Bash', input: { command: 'npm test' } },
    ],
  },
})

export const readLine = JSON.stringify({
  type: 'assistant',
  message: {
    content: [
      { type: 'tool_use', name: 'Read', input: { file_path: '/tmp/x.ts' } },
    ],
  },
})

export const grepLine = JSON.stringify({
  type: 'assistant',
  message: {
    content: [
      { type: 'tool_use', name: 'Grep', input: { pattern: 'TODO' } },
    ],
  },
})

export const thinkingLine = JSON.stringify({
  type: 'assistant',
  message: { content: [{ type: 'thinking', thinking: 'hmm...' }] },
})

export const textLine = JSON.stringify({
  type: 'assistant',
  message: { content: [{ type: 'text', text: 'Done!' }] },
})

export const userLine = JSON.stringify({
  type: 'user',
  message: { content: 'Fix the bug' },
})
