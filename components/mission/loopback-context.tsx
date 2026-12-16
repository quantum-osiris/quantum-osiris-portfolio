'use client'

import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

import {
  CONNECTING_MODE_PILL,
  createInitialLoopbackState,
  disconnectLoopbackState,
  probeLocalLoopbackNode,
} from '@/lib/mission/loopback'
import type { LoopbackConnectionState } from '@/lib/mission/loopback'

interface LoopbackNodeContextValue {
  state: LoopbackConnectionState
  bearerInput: string
  setBearerInput: (value: string) => void
  connect: () => Promise<void>
  disconnect: () => void
}

const DEFAULT_CONTEXT: LoopbackNodeContextValue = {
  state: createInitialLoopbackState(),
  bearerInput: '',
  setBearerInput: () => {},
  connect: async () => {},
  disconnect: () => {},
}

const LoopbackNodeContext = createContext<LoopbackNodeContextValue>(DEFAULT_CONTEXT)

/**
 * Shares opt-in 127.0.0.1:8788 connection state across Mission Control telemetry
 * and the Dual-Substrate Engineering Mesh without issuing any probe on mount.
 */
export function LoopbackNodeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LoopbackConnectionState>(() => createInitialLoopbackState())
  const [bearerInput, setBearerInput] = useState('')

  async function connect() {
    setState((prev) => ({
      ...prev,
      mode: 'connecting',
      statusPill: CONNECTING_MODE_PILL,
      diagnostic: null,
    }))
    const next = await probeLocalLoopbackNode({ token: bearerInput })
    setState(next)
  }

  function disconnect() {
    setState(disconnectLoopbackState())
  }

  return (
    <LoopbackNodeContext.Provider
      value={{
        state,
        bearerInput,
        setBearerInput,
        connect,
        disconnect,
      }}
    >
      {children}
    </LoopbackNodeContext.Provider>
  )
}

export function useLoopbackNode(): LoopbackNodeContextValue {
  return useContext(LoopbackNodeContext)
}
