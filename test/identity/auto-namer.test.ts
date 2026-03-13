import { describe, it, expect } from 'vitest'
import { generateName } from '../../src/identity/auto-namer.js'

describe('generateName', () => {
  it('extracts simple project name from path', () => {
    expect(generateName('/dev/arthur', new Set())).toBe('arthur')
  })

  it('removes -astro suffix', () => {
    expect(generateName('/dev/everfranz2-astro', new Set())).toBe('everfranz2')
  })

  it('removes -app suffix', () => {
    expect(generateName('/dev/my-project-app', new Set())).toBe('my-project')
  })

  it('removes -web suffix', () => {
    expect(generateName('/dev/dashboard-web', new Set())).toBe('dashboard')
  })

  it('removes -api suffix', () => {
    expect(generateName('/dev/backend-api', new Set())).toBe('backend')
  })

  it('removes -next suffix', () => {
    expect(generateName('/dev/store-next', new Set())).toBe('store')
  })

  it('removes versioned suffix like -v2', () => {
    expect(generateName('/dev/mysite-v3', new Set())).toBe('mysite')
  })

  it('truncates to 12 chars at word boundary', () => {
    expect(generateName('/dev/super-long-project-name-here', new Set())).toBe('super-long')
  })

  it('truncates long single word to 12 chars', () => {
    expect(generateName('/dev/abcdefghijklmnop', new Set())).toBe('abcdefghijkl')
  })

  it('appends -2 on collision', () => {
    expect(generateName('/dev/arthur', new Set(['arthur']))).toBe('arthur-2')
  })

  it('appends -3 when -2 also exists', () => {
    expect(generateName('/dev/arthur', new Set(['arthur', 'arthur-2']))).toBe('arthur-3')
  })

  it('handles root path edge case', () => {
    const name = generateName('/', new Set())
    expect(name.length).toBeGreaterThan(0)
  })

  it('scales to 10K collisions', () => {
    const existing = new Set<string>()
    existing.add('arthur')
    for (let i = 2; i <= 10_000; i++) {
      existing.add(`arthur-${i}`)
    }
    expect(generateName('/dev/arthur', existing)).toBe('arthur-10001')
  })
})
