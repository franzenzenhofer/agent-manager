import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import {
  loadLastTab,
  saveLastTab,
} from '../../src/control/switch-history.js'

describe('switch-history', () => {
  let tmpDir: string
  let historyPath: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'agent-mgr-switch-'))
    historyPath = join(tmpDir, 'last-tab.json')
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  it('returns null when no history exists', () => {
    expect(loadLastTab(historyPath)).toBeNull()
  })

  it('saves and loads tab title', () => {
    saveLastTab(historyPath, '[arthur] Claude')
    expect(loadLastTab(historyPath)).toBe('[arthur] Claude')
  })

  it('overwrites previous value', () => {
    saveLastTab(historyPath, '[arthur] Claude')
    saveLastTab(historyPath, '[seervo] Codex')
    expect(loadLastTab(historyPath)).toBe('[seervo] Codex')
  })

  it('handles corrupted file', () => {
    const { writeFileSync } = require('node:fs')
    writeFileSync(historyPath, 'garbage')
    expect(loadLastTab(historyPath)).toBeNull()
  })
})
