import { describe, it, expect } from 'vitest'
import { isProcessAlive } from '../../src/control/agent-stopper.js'

describe('isProcessAlive', () => {
  it('returns true for current process', () => {
    expect(isProcessAlive(process.pid)).toBe(true)
  })

  it('returns false for non-existent PID', () => {
    expect(isProcessAlive(99999999)).toBe(false)
  })

  it('returns false for PID 0', () => {
    expect(isProcessAlive(0)).toBe(false)
  })

  it('returns false for negative PID', () => {
    expect(isProcessAlive(-1)).toBe(false)
  })
})
