import { describe, it, expect } from 'vitest'
import { parsePsOutput, parsePgrepOutput } from '../../src/adapters/process-scanner.js'

const FIXTURE_PS_LINE_CLAUDE =
  'franzenzenhofer  62863  14.4  1.9 509298496 486192 s006  S+   10:36AM  21:02.58 /Users/franzenzenhofer/.local/bin/claude --dangerously-skip-permissions'

const FIXTURE_PS_LINE_CODEX =
  'franzenzenhofer  39280   0.0  0.5 435756800 133728 s000  S+   12:06AM   5:01.51 /Users/franzenzenhofer/.nvm/versions/node/v25.1.0/lib/node_modules/@openai/codex/node_modules/@openai/codex-darwin-arm64/vendor/aarch64-apple-darwin/codex/codex --dangerously-bypass-approvals-and-sandbox'

const FIXTURE_PS_LINE_CHROME_HOST =
  'franzenzenhofer  13429   0.0  0.1 508717568  15168   ??  S    Thu10PM   0:03.15 /Users/franzenzenhofer/.local/share/claude/versions/2.1.72 --chrome-native-host'

const FIXTURE_PS_LINE_SHELL =
  'franzenzenhofer  14335   0.0  0.0 435308320   1168   ??  Ss   10:23PM   0:00.01 /bin/zsh -c source /Users/franzenzenhofer/.claude/shell-snapshots/snapshot.sh'

describe('parsePgrepOutput', () => {
  it('parses newline-separated PIDs', () => {
    const pids = parsePgrepOutput('62863\n22253\n16612\n')
    expect(pids).toEqual([62863, 22253, 16612])
  })

  it('handles empty output', () => {
    const pids = parsePgrepOutput('')
    expect(pids).toEqual([])
  })

  it('skips non-numeric lines', () => {
    const pids = parsePgrepOutput('62863\n\n22253\n')
    expect(pids).toEqual([62863, 22253])
  })
})

describe('parsePsOutput', () => {
  it('parses a Claude process line', () => {
    const agents = parsePsOutput(FIXTURE_PS_LINE_CLAUDE)
    expect(agents).toHaveLength(1)
    const agent = agents[0]!
    expect(agent.pid).toBe(62863)
    expect(agent.tty).toBe('s006')
    expect(agent.cpuPercent).toBe(14.4)
    expect(agent.memoryMB).toBeGreaterThan(0)
    expect(agent.agentType).toBe('claude')
    expect(agent.command).toContain('claude')
  })

  it('parses a Codex process line', () => {
    const agents = parsePsOutput(FIXTURE_PS_LINE_CODEX)
    expect(agents).toHaveLength(1)
    expect(agents[0]!.pid).toBe(39280)
    expect(agents[0]!.agentType).toBe('codex')
    expect(agents[0]!.tty).toBe('s000')
  })

  it('filters out chrome-native-host processes', () => {
    const agents = parsePsOutput(FIXTURE_PS_LINE_CHROME_HOST)
    expect(agents).toHaveLength(0)
  })

  it('filters out shell/snapshot processes', () => {
    const agents = parsePsOutput(FIXTURE_PS_LINE_SHELL)
    expect(agents).toHaveLength(0)
  })

  it('parses multiple lines', () => {
    const input = [
      FIXTURE_PS_LINE_CLAUDE,
      FIXTURE_PS_LINE_CODEX,
      FIXTURE_PS_LINE_CHROME_HOST,
      FIXTURE_PS_LINE_SHELL,
    ].join('\n')
    const agents = parsePsOutput(input)
    expect(agents).toHaveLength(2)
    expect(agents[0]!.agentType).toBe('claude')
    expect(agents[1]!.agentType).toBe('codex')
  })

  it('handles empty input', () => {
    expect(parsePsOutput('')).toEqual([])
  })

  it('handles processes with no TTY (??)', () => {
    const line =
      'franzenzenhofer  99999   1.0  0.5 509298496 486192   ??  S+   10:36AM  21:02.58 /Users/franzenzenhofer/.local/bin/claude'
    const agents = parsePsOutput(line)
    expect(agents).toHaveLength(1)
    expect(agents[0]!.tty).toBe('??')
  })

  it('converts RSS kilobytes to megabytes', () => {
    const agents = parsePsOutput(FIXTURE_PS_LINE_CLAUDE)
    // RSS 486192 KB = ~475 MB
    expect(agents[0]!.memoryMB).toBeCloseTo(475, 0)
  })
})
