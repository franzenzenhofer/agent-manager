import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { loadIdentities, saveIdentities } from '../../src/identity/identity-store.js'
import type { IdentityMap } from '../../src/types/identity.js'

describe('identity-store', () => {
  let tmpDir: string
  let storePath: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'agent-mgr-test-'))
    storePath = join(tmpDir, 'identities.json')
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  it('returns empty map when file does not exist', () => {
    const result = loadIdentities(storePath)
    expect(result.entries).toEqual([])
  })

  it('round-trips identity data', () => {
    const data: IdentityMap = {
      entries: [
        {
          cwd: '/dev/arthur',
          colorHex: '#ff6b6b',
          colorIndex: 0,
          customName: null,
          assignedAt: '2026-03-13T22:00:00Z',
        },
      ],
    }
    saveIdentities(storePath, data)
    const loaded = loadIdentities(storePath)
    expect(loaded.entries).toHaveLength(1)
    expect(loaded.entries[0]!.cwd).toBe('/dev/arthur')
    expect(loaded.entries[0]!.colorHex).toBe('#ff6b6b')
  })

  it('handles multiple entries', () => {
    const data: IdentityMap = {
      entries: [
        { cwd: '/dev/a', colorHex: '#aaa', colorIndex: 0, customName: null, assignedAt: '' },
        { cwd: '/dev/b', colorHex: '#bbb', colorIndex: 1, customName: 'custom', assignedAt: '' },
      ],
    }
    saveIdentities(storePath, data)
    const loaded = loadIdentities(storePath)
    expect(loaded.entries).toHaveLength(2)
    expect(loaded.entries[1]!.customName).toBe('custom')
  })

  it('returns empty map for corrupted file', () => {
    const { writeFileSync } = require('node:fs')
    writeFileSync(storePath, 'not json!!!')
    const result = loadIdentities(storePath)
    expect(result.entries).toEqual([])
  })
})
