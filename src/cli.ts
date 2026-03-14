import { Command } from 'commander'
import { handleList } from './cli-handlers.js'
import { registerCommands } from './cli-commands.js'

export function createCli(): Command {
  const program = new Command()
    .name('agent-manager')
    .description('Monitor, control, and visually identify running AI agent sessions')
    .version('0.1.0')

  program.command('list')
    .description('List all discovered agents')
    .option('--json', 'Output as JSON')
    .option('--filter <expr>', 'Filter agents')
    .option('--sort <field>', 'Sort by field', 'name')
    .option('--desc', 'Sort descending')
    .option('--limit <n>', 'Limit results', parseInt)
    .option('--offset <n>', 'Skip results', parseInt)
    .action(handleList)

  program.command('count')
    .description('Count agents')
    .option('--json', 'Output as JSON')
    .option('--by-status', 'Group by status')
    .option('--by-type', 'Group by type')
    .action(async (opts) => {
      const { handleCount } = await import('./cli-handlers.js')
      await handleCount(opts)
    })

  program.command('paint').description('Apply subtle terminal bg colors (no title change)')
    .action(async () => { const { handlePaint } = await import('./cli-handlers.js'); await handlePaint() })

  program.command('name').description('Set tab titles to [name] Claude/Codex/Gemini')
    .action(async () => { const { handleName } = await import('./cli-handlers.js'); await handleName() })

  program.command('unpaint').description('Reset terminal colors and titles')
    .action(async () => { const { handleUnpaint } = await import('./cli-handlers.js'); await handleUnpaint() })

  registerCommands(program)
  return program
}
