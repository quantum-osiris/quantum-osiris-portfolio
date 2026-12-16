'use client'

import { useCallback } from 'react'
import useSWR, { useSWRConfig } from 'swr'

import type { PairingSnapshot } from '@/lib/pairing/contract'
import { pairWithLocalNode, PairingError } from '@/lib/pairing/contract'

const ARMED_KEY = 'osiris-pairing-armed'
const SNAPSHOT_KEY = 'osiris-pairing-snapshot'
const REMEMBER_KEY = 'osiris.pairing.remember'
const REFRESH_MS = 20_000

export type PairingStatus = 'unpaired' | 'pairing' | 'paired' | 'failed'

export interface NodePairing {
  status: PairingStatus
  snapshot: PairingSnapshot | undefined
  /** Friendly reason for the last failed handshake or refresh; never a raw stack or path. */
  problem: string | null
  /** True while paired but the latest refresh failed, so the shown receipt is the last good one. */
  stale: boolean
  pair: () => void
  unpair: () => void
}

function readRemembered(): boolean {
  try {
    return window.localStorage.getItem(REMEMBER_KEY) === '1'
  } catch {
    return false
  }
}

function writeRemembered(on: boolean) {
  try {
    if (on) window.localStorage.setItem(REMEMBER_KEY, '1')
    else window.localStorage.removeItem(REMEMBER_KEY)
  } catch {
    /* storage disabled: pairing simply is not remembered */
  }
}

function describe(error: unknown): string {
  if (error instanceof PairingError) return error.message
  return 'Pairing failed for an unknown reason.'
}

/**
 * Pairing state for the local OSIRIS node, shared by every component through SWR.
 * Nothing is probed until the visitor asks to pair (or paired earlier in this browser).
 */
export function useNodePairing(): NodePairing {
  const { mutate } = useSWRConfig()
  const { data: armed = false } = useSWR<boolean>(ARMED_KEY, readRemembered, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
  })

  const { data, error, isLoading } = useSWR<PairingSnapshot, unknown>(armed ? SNAPSHOT_KEY : null, () => pairWithLocalNode(), {
    refreshInterval: (latest) => (latest ? REFRESH_MS : 0),
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    dedupingInterval: 2_000,
  })

  const pair = useCallback(() => {
    writeRemembered(true)
    if (armed) void mutate(SNAPSHOT_KEY)
    else void mutate(ARMED_KEY, true, { revalidate: false })
  }, [armed, mutate])

  const unpair = useCallback(() => {
    writeRemembered(false)
    void mutate(ARMED_KEY, false, { revalidate: false })
    void mutate(SNAPSHOT_KEY, undefined, { revalidate: false })
  }, [mutate])

  let status: PairingStatus = 'unpaired'
  if (armed) status = data ? 'paired' : isLoading ? 'pairing' : error ? 'failed' : 'pairing'

  return {
    status,
    snapshot: armed ? data : undefined,
    problem: armed && error ? describe(error) : null,
    stale: Boolean(armed && data && error),
    pair,
    unpair,
  }
}
