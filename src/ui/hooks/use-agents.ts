import { useState, useEffect, useRef } from 'react'
import { buildAgentBasics } from '../../state/agent-builder.js'
import type { AgentBasic } from '../../types/agent.js'

const POLL_INTERVAL_MS = 3000

export function useAgents(): {
  readonly agents: readonly AgentBasic[]
  readonly loading: boolean
} {
  const [agents, setAgents] = useState<readonly AgentBasic[]>([])
  const [loading, setLoading] = useState(true)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true

    const poll = async (): Promise<void> => {
      const discovered = await buildAgentBasics()
      if (mountedRef.current) {
        setAgents(discovered)
        setLoading(false)
      }
    }

    void poll()
    const timer = setInterval(() => void poll(), POLL_INTERVAL_MS)

    return () => {
      mountedRef.current = false
      clearInterval(timer)
    }
  }, [])

  return { agents, loading }
}
