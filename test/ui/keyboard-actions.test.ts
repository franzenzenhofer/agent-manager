import { describe, it, expect } from 'vitest'
import { parseKeyAction } from '../../src/ui/hooks/key-actions.js'

describe('parseKeyAction', () => {
  it('q → quit', () => {
    expect(parseKeyAction('q', {}, 'normal')).toBe('quit')
  })

  it('? → toggle-help', () => {
    expect(parseKeyAction('?', {}, 'normal')).toBe('toggle-help')
  })

  it('s → switch-to', () => {
    expect(parseKeyAction('s', {}, 'normal')).toBe('switch-to')
  })

  it('b → switch-back', () => {
    expect(parseKeyAction('b', {}, 'normal')).toBe('switch-back')
  })

  it('x → stop-agent', () => {
    expect(parseKeyAction('x', {}, 'normal')).toBe('stop-agent')
  })

  it('p → paint', () => {
    expect(parseKeyAction('p', {}, 'normal')).toBe('paint')
  })

  it('n → name-tabs', () => {
    expect(parseKeyAction('n', {}, 'normal')).toBe('name-tabs')
  })

  it('/ → enter-filter', () => {
    expect(parseKeyAction('/', {}, 'normal')).toBe('enter-filter')
  })

  it('j → nav-down', () => {
    expect(parseKeyAction('j', {}, 'normal')).toBe('nav-down')
  })

  it('k → nav-up', () => {
    expect(parseKeyAction('k', {}, 'normal')).toBe('nav-up')
  })

  it('Escape in filter mode → exit-filter', () => {
    expect(parseKeyAction('', { escape: true }, 'filter')).toBe('exit-filter')
  })

  it('regular key in filter mode → filter-input', () => {
    expect(parseKeyAction('a', {}, 'filter')).toBe('filter-input')
  })

  it('backspace in filter mode → filter-backspace', () => {
    expect(parseKeyAction('', { backspace: true }, 'filter')).toBe('filter-backspace')
  })

  it('return in filter mode → exit-filter', () => {
    expect(parseKeyAction('', { return: true }, 'filter')).toBe('exit-filter')
  })

  it('number keys → nav-to', () => {
    expect(parseKeyAction('3', {}, 'normal')).toBe('nav-to')
  })
})
