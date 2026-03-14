import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

export function loadLastTab(filePath: string): string | null {
  try {
    const raw = readFileSync(filePath, 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed === 'object' && parsed !== null && 'title' in parsed) {
      const title = (parsed as Record<string, unknown>)['title']
      return typeof title === 'string' ? title : null
    }
    return null
  } catch {
    return null
  }
}

export function saveLastTab(filePath: string, title: string): void {
  mkdirSync(dirname(filePath), { recursive: true })
  writeFileSync(filePath, JSON.stringify({ title }), 'utf-8')
}
