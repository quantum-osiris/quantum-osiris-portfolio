'use client'

import { useCallback, useEffect, useState } from 'react'
import useSWR from 'swr'

import type { ChainReport } from '@/lib/mission/ledger'
import type { Command } from '@/lib/mission/reducer'
import type { Hypothesis, MissionDoc } from '@/lib/mission/types'
import { getRepository } from '@/lib/mission/browser'
import { verifyChain } from '@/lib/mission/ledger'
import { preRegistrationDigest } from '@/lib/mission/prereg'
import { STORAGE_KEY } from '@/lib/mission/repository'

const DOC_KEY = 'mission-doc'

/** The records kept in this browser, shared by every component and kept in step across tabs. */
export function useMission() {
  const { data, error, mutate } = useSWR<MissionDoc, Error>(DOC_KEY, () => getRepository().load(), {
    shouldRetryOnError: false,
  })

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEY) void mutate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [mutate])

  const dispatch = useCallback(
    async (command: Command) => {
      const next = await getRepository().dispatch(command)
      await mutate(next, { revalidate: false })
      return next
    },
    [mutate],
  )

  return { doc: data, error, dispatch, reload: mutate }
}

/** Runs one change and keeps the reason if a rule refuses it. */
export function useCommand() {
  const { dispatch } = useMission()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const run = useCallback(
    async (command: Command): Promise<boolean> => {
      setPending(true)
      setError(null)
      try {
        await dispatch(command)
        return true
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'That change could not be made.')
        return false
      } finally {
        setPending(false)
      }
    },
    [dispatch],
  )

  return { run, error, pending }
}

export function useChainReport(doc: MissionDoc | undefined): ChainReport | undefined {
  const head = doc?.activity.at(-1)?.chain_hash ?? 'none'
  const { data } = useSWR(doc ? ['mission-chain', doc.activity.length, head] : null, () =>
    verifyChain(doc?.activity ?? []),
  )
  return data
}

export function usePreRegistrationDigest(hypothesis: Hypothesis): string | undefined {
  const { data } = useSWR(
    hypothesis.preRegisteredAt === null ? null : ['mission-prereg', hypothesis.id, hypothesis.preRegisteredAt],
    () => preRegistrationDigest(hypothesis),
  )
  return data
}
