'use client'

import { useState } from 'react'
import { PlugZap, WifiOff } from 'lucide-react'

import {
  CONNECTING_MODE_PILL,
  LOOPBACK_HOST,
  createInitialLoopbackState,
  disconnectLoopbackState,
  probeLocalLoopbackNode,
} from '@/lib/mission/loopback'
import type { LoopbackConnectionState } from '@/lib/mission/loopback'
import { SNAPSHOT_MODE_NOTICE } from '@/lib/mission-control-data'
import { cn } from '@/lib/utils'

/**
 * Truthful connection indicator for /mission-control. The static deterministic
 * ledger always renders; a live local HORUS daemon overlay on 127.0.0.1 is
 * strictly opt-in and no probe fires on page load.
 */
export function ConnectionBanner() {
  const [state, setState] = useState<LoopbackConnectionState>(() => createInitialLoopbackState())

  async function connect() {
    setState((prev) => ({ ...prev, mode: 'connecting', statusPill: CONNECTING_MODE_PILL, diagnostic: null }))
    setState(await probeLocalLoopbackNode({}))
  }

  function disconnect() {
    setState(disconnectLoopbackState())
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex rounded border px-2 py-0.5 font-mono text-[11px]',
              state.mode === 'live'
                ? 'border-primary/40 bg-primary/10 text-primary'
                : state.mode === 'connecting'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  : 'border-success/40 bg-success/10 text-success',
            )}
          >
            {state.statusPill}
          </span>
          {state.mode !== 'live' ? (
            <span className="font-mono text-[11px] text-muted-foreground">{SNAPSHOT_MODE_NOTICE}</span>
          ) : (
            <span className="font-mono text-[11px] text-muted-foreground">
              Live local node manifest received from {LOOPBACK_HOST}; static ledger remains the published record.
            </span>
          )}
        </div>
        {state.mode === 'live' ? (
          <button
            type="button"
            onClick={disconnect}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 font-mono text-xs text-foreground hover:border-primary/50"
          >
            <WifiOff className="size-3.5" aria-hidden="true" />
            Disconnect (Return to Snapshot Mode)
          </button>
        ) : (
          <button
            type="button"
            onClick={connect}
            disabled={state.mode === 'connecting'}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-mono text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <PlugZap className="size-3.5" aria-hidden="true" />
            {state.mode === 'connecting' ? 'Connecting…' : `Connect Local HORUS Daemon (${LOOPBACK_HOST})`}
          </button>
        )}
      </div>
      {state.diagnostic ? (
        <p
          role="status"
          className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200"
        >
          {state.diagnostic}
        </p>
      ) : null}
    </div>
  )
}
