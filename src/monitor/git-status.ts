import type { FileChange } from '../types/agent.js'

const SUMMARY_RE = /^\s*\d+ files? changed/
const STAT_LINE_RE = /^\s*(.+?)\s+\|\s+(\d+)/
const INSERTIONS_RE = /(\d+) insertions?\(\+\)/
const DELETIONS_RE = /(\d+) deletions?\(-\)/

export function parseGitDiffStat(output: string): readonly FileChange[] {
  const lines = output.split('\n').filter((l) => l.trim().length > 0)
  const summaryLine = lines.find((l) => SUMMARY_RE.test(l))
  if (!summaryLine && lines.length === 0) return []

  const insertions = summaryLine
    ? Number(INSERTIONS_RE.exec(summaryLine)?.[1] ?? 0)
    : 0
  const deletions = summaryLine
    ? Number(DELETIONS_RE.exec(summaryLine)?.[1] ?? 0)
    : 0

  const fileLines = lines.filter(
    (l) => STAT_LINE_RE.test(l) && !SUMMARY_RE.test(l),
  )

  if (fileLines.length === 0) return []
  const firstFile = fileLines[0]
  if (fileLines.length === 1 && firstFile !== undefined) {
    const match = STAT_LINE_RE.exec(firstFile)
    const filePath = match?.[1]?.trim()
    if (!match || filePath === undefined) return []
    const isNew = deletions === 0 && insertions > 0
    return [
      {
        path: filePath,
        status: isNew ? 'A' : 'M',
        additions: insertions,
        deletions,
      },
    ]
  }

  return fileLines.map((line) => {
    const match = STAT_LINE_RE.exec(line)
    const path = match?.[1]?.trim() ?? ''
    return { path, status: 'M' as const, additions: 0, deletions: 0 }
  })
}

export function parseGitBranch(output: string): string | null {
  const trimmed = output.trim()
  return trimmed.length > 0 ? trimmed : null
}
