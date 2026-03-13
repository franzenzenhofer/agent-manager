import { useState, useEffect } from 'react'
import { useStdout } from 'ink'

type TerminalSize = { readonly columns: number; readonly rows: number }

export function useTerminalSize(): TerminalSize {
  const { stdout } = useStdout()
  const [size, setSize] = useState<TerminalSize>({
    columns: stdout.columns || 80,
    rows: stdout.rows || 24,
  })

  useEffect(() => {
    const onResize = (): void => {
      setSize({ columns: stdout.columns || 80, rows: stdout.rows || 24 })
    }
    stdout.on('resize', onResize)
    return () => { stdout.off('resize', onResize) }
  }, [stdout])

  return size
}
