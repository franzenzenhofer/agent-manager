import type { Command } from 'commander'

export function registerCommands(program: Command): void {
  program.command('status <nameOrPid>')
    .description('Show detailed status for one agent')
    .option('--json', 'Output as JSON')
    .action(async (id: string, opts) => {
      const { handleStatus } = await import('./cli-handlers-extra.js')
      await handleStatus(id, opts)
    })

  program.command('switch [nameOrPid]')
    .description('Switch to agent tab/window (--back to return)')
    .option('--back', 'Switch back to previous tab')
    .action(async (id: string, opts) => {
      const { handleSwitch } = await import('./cli-handlers-extra.js')
      await handleSwitch(id, opts)
    })

  program.command('stop <nameOrPid>')
    .description('Gracefully stop an agent')
    .option('--all', 'Stop all agents')
    .option('--filter <expr>', 'Stop matching agents')
    .action(async (id: string, opts) => {
      const { handleStop } = await import('./cli-handlers-extra.js')
      await handleStop(id, opts)
    })

  program.command('watch')
    .description('Stream agent events as NDJSON')
    .option('--filter <expr>', 'Filter events')
    .action(async (opts) => {
      const { handleWatch } = await import('./cli-handlers-watch.js')
      await handleWatch(opts)
    })

  program.command('rename <oldName> <newName>')
    .description('Rename an agent')
    .action(async (oldName: string, newName: string) => {
      const { handleRename } = await import('./cli-handlers-watch.js')
      await handleRename(oldName, newName)
    })
}
