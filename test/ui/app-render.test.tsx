import { describe, it, expect } from 'vitest'
import React from 'react'
import { render } from 'ink-testing-library'
import { Header } from '../../src/ui/header.js'
import { AgentRow } from '../../src/ui/agent-row.js'
import { StatusBar } from '../../src/ui/status-bar.js'
import { AgentDetail } from '../../src/ui/agent-detail.js'
import { HelpOverlay } from '../../src/ui/help-overlay.js'
import type { AgentBasic, AgentStatus } from '../../src/types/agent.js'

function mockAgent(overrides: Partial<AgentBasic> = {}): AgentBasic {
  return {
    pid: 62863, tty: 's006', name: 'arthur', colorHex: '#ff6b6b',
    status: 'active', cwd: '/Users/franzenzenhofer/dev/arthur',
    projectName: 'arthur', agentType: 'claude', cpuPercent: 4.1, memoryMB: 449,
    ...overrides,
  }
}

describe('Header', () => {
  it('renders agent count', () => {
    const byStatus: Record<AgentStatus, number> = { active: 3, idle: 2, stopped: 0, error: 0 }
    const { lastFrame } = render(<Header total={5} byStatus={byStatus} viewLabel="flat" />)
    expect(lastFrame()).toContain('5 agents')
    expect(lastFrame()).toContain('3')
  })
})

describe('AgentRow', () => {
  it('renders agent name and index', () => {
    const { lastFrame } = render(
      <AgentRow agent={mockAgent()} index={0} isSelected={false} toolBadge="Edit" />,
    )
    const frame = lastFrame()
    expect(frame).toContain('arthur')
    expect(frame).toContain('Edit')
    expect(frame).toContain('1')
  })

  it('shows selection cursor when selected', () => {
    const { lastFrame } = render(
      <AgentRow agent={mockAgent()} index={0} isSelected={true} toolBadge="Idle" />,
    )
    expect(lastFrame()).toContain('▸')
  })
})

describe('AgentDetail', () => {
  it('renders agent details', () => {
    const { lastFrame } = render(
      <AgentDetail agent={mockAgent()} toolBadge="Edit" />,
    )
    const frame = lastFrame()
    expect(frame).toContain('arthur')
    expect(frame).toContain('62863')
    expect(frame).toContain('4.1%')
    expect(frame).toContain('449MB')
  })
})

describe('StatusBar', () => {
  it('renders keybinding hints', () => {
    const { lastFrame } = render(<StatusBar />)
    expect(lastFrame()).toContain('j/k')
    expect(lastFrame()).toContain('help')
  })
})

describe('HelpOverlay', () => {
  it('renders keybinding list', () => {
    const { lastFrame } = render(<HelpOverlay />)
    expect(lastFrame()).toContain('Keybindings')
    expect(lastFrame()).toContain('Navigate')
  })
})

describe('Dashboard key uniqueness', () => {
  it('handles duplicate PIDs without error', async () => {
    const { Dashboard } = await import('../../src/ui/dashboard.js')
    const agents = [
      mockAgent({ pid: 100, name: 'a' }),
      mockAgent({ pid: 100, name: 'b' }),
    ]
    const { lastFrame } = render(
      <Dashboard agents={agents} selectedIndex={0} toolBadges={new Map()} />,
    )
    expect(lastFrame()).toContain('a')
    expect(lastFrame()).toContain('b')
  })
})
