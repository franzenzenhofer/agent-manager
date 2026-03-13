import { Command } from 'commander'
import { handleList } from './cli-handlers.js'

export function createCli(): Command {
  const program = new Command()
    .name('agent-manager')
    .description('Monitor, control, and visually identify running AI agent sessions')
    .version('0.1.0')

  program
    .command('list')
    .description('List all discovered agents')
    .option('--json', 'Output as JSON')
    .option('--filter <expr>', 'Filter agents')
    .option('--sort <field>', 'Sort by field', 'name')
    .option('--desc', 'Sort descending')
    .option('--limit <n>', 'Limit results', parseInt)
    .option('--offset <n>', 'Skip results', parseInt)
    .action(handleList)

  program
    .command('count')
    .description('Count agents')
    .option('--json', 'Output as JSON')
    .option('--by-status', 'Group by status')
    .option('--by-type', 'Group by type')
    .option('--by-project', 'Group by project')
    .action(async (opts) => {
      const { handleCount } = await import('./cli-handlers.js')
      await handleCount(opts)
    })

  program
    .command('paint')
    .description('Apply terminal colors to agent tabs')
    .action(async () => {
      const { handlePaint } = await import('./cli-handlers.js')
      await handlePaint()
    })

  program
    .command('unpaint')
    .description('Reset terminal colors')
    .action(async () => {
      const { handleUnpaint } = await import('./cli-handlers.js')
      await handleUnpaint()
    })

  return program
}
