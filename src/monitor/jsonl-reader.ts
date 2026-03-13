import { openSync, readSync, fstatSync, closeSync } from 'node:fs'

const DEFAULT_CHUNK = 8192
const GROW_FACTOR = 2

export function readLastBytes(filePath: string, maxBytes: number): string {
  let fd: number
  try {
    fd = openSync(filePath, 'r')
  } catch {
    return ''
  }

  try {
    const size = fstatSync(fd).size
    if (size === 0) return ''

    const readSize = Math.min(maxBytes, size)
    const offset = size - readSize
    const buf = Buffer.alloc(readSize)
    readSync(fd, buf, 0, readSize, offset)
    return buf.toString('utf-8')
  } finally {
    closeSync(fd)
  }
}

export function readLastLines(
  filePath: string,
  maxLines: number,
): readonly string[] {
  let chunk = DEFAULT_CHUNK
  let raw = readLastBytes(filePath, chunk)
  if (raw.length === 0) return []

  let isFullFile = raw.length < chunk
  let lines = extractLines(raw, isFullFile)

  while (lines.length < maxLines && !isFullFile) {
    chunk *= GROW_FACTOR
    const bigger = readLastBytes(filePath, chunk)
    isFullFile = bigger.length < chunk
    if (bigger.length === raw.length) break
    raw = bigger
    lines = extractLines(raw, isFullFile)
  }

  return lines.slice(-maxLines)
}

function extractLines(text: string, isFullFile: boolean): string[] {
  const parts = text.split('\n').filter((l) => l.length > 0)
  if (!isFullFile && parts.length > 0) parts.shift()
  return parts
}
