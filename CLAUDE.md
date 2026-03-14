# Agent Manager

## Philosophy
**Unix philosophy: one command does one thing well.**
- `list` lists. `count` counts. `paint` paints. `name` names. `switch` switches. `stop` stops.
- Commands do NOT have side effects outside their stated purpose.
- Compose with pipes: `agent-manager name && agent-manager switch seervo`
- Every command supports `--json` for machine consumption.
- Stdout for data, stderr for messages.

## Commands
```bash
agent-manager list [--json] [--filter] [--sort] [--desc] [--limit] [--offset]
agent-manager count [--json] [--by-status] [--by-type]
agent-manager status <name|pid> [--json]
agent-manager paint          # subtle bg colors only
agent-manager name           # set tab titles [name] Claude/Codex
agent-manager unpaint        # reset colors and titles
agent-manager switch <name|pid>  # switch to tab/window
agent-manager stop <name|pid> [--all] [--filter]
agent-manager watch [--filter]   # NDJSON event stream
agent-manager rename <old> <new>
```

## Quality Gates
```bash
npm run check   # typecheck + lint + test + build (ALL must pass)
```

## Architecture
- TypeScript strict, ESM, ≤75 lines per source file
- TDD: test first, watch fail, implement, watch pass
- No mocks in production code
- Zero native dependencies
- Ink/React for TUI, commander for CLI

## Terminal Integration
- Colors: subtle tints near user's actual terminal bg (detected via Ghostty config)
- Names: `[agentName] Claude/Codex/Gemini` via OSC 0
- Switch: finds tab by title in Ghostty Window menu (works across windows)
- Paint uses WCAG contrast to auto-select readable fg color
