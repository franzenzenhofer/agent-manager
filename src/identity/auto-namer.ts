import path from 'node:path'

const SUFFIX_PATTERN = /-(app|web|api|astro|next|v\d+)$/

function stripSuffix(name: string): string {
  return name.replace(SUFFIX_PATTERN, '')
}

function truncate(name: string, maxLen: number): string {
  if (name.length <= maxLen) return name
  const lastHyphen = name.lastIndexOf('-', maxLen)
  if (lastHyphen > 0) return name.slice(0, lastHyphen)
  return name.slice(0, maxLen)
}

export function generateName(
  cwd: string,
  existingNames: ReadonlySet<string>,
): string {
  const raw = path.basename(cwd) || 'root'
  const stripped = stripSuffix(raw)
  const base = truncate(stripped, 12)

  if (!existingNames.has(base)) return base

  for (let i = 2; ; i++) {
    const candidate = `${base}-${i}`
    if (!existingNames.has(candidate)) return candidate
  }
}
