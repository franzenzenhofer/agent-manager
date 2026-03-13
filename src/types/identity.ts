export type ColorIdentity = {
  readonly cwd: string
  readonly colorHex: string
  readonly colorIndex: number
  readonly customName: string | null
  readonly assignedAt: string
}

export type IdentityMap = {
  readonly entries: readonly ColorIdentity[]
}
