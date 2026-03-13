#!/usr/bin/env node
import { createCli } from './cli.js'

const program = createCli()
const args = process.argv.slice(2)
const hasCommand = args.length > 0 && args[0] !== undefined && !args[0].startsWith('-')

if (!hasCommand && args.length === 0) {
  // TUI mode: launch interactive dashboard
  const { render } = await import('ink')
  const React = await import('react')
  const { App } = await import('./app.js')
  render(React.createElement(App), { exitOnCtrlC: true })
} else {
  program.parse()
}
