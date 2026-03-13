import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import type { IdentityMap } from '../types/identity.js'

const EMPTY_MAP: IdentityMap = { entries: [] }

export function loadIdentities(filePath: string): IdentityMap {
  try {
    const raw = readFileSync(filePath, 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    if (isIdentityMap(parsed)) return parsed
    return EMPTY_MAP
  } catch {
    return EMPTY_MAP
  }
}

export function saveIdentities(filePath: string, data: IdentityMap): void {
  mkdirSync(dirname(filePath), { recursive: true })
  writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

function isIdentityMap(value: unknown): value is IdentityMap {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return Array.isArray(obj['entries'])
}
