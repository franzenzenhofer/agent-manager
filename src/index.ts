#!/usr/bin/env node
import { createCli } from './cli.js'

const program = createCli()

// If no args or only flags, default to 'list' command for now
// TUI mode will be added in a later phase
const args = process.argv.slice(2)
const hasCommand = args.length > 0 && !args[0]?.startsWith('-')

if (!hasCommand && args.length === 0) {
  // Default: list all agents (TUI mode placeholder)
  program.parse(['node', 'agent-manager', 'list'])
} else {
  program.parse()
}
