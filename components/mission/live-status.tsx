'use client'

import { useState } from 'react'
import { Activity, Database, KeyRound, Layers, PlugZap, ShieldCheck, WifiOff } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import {
  buildMissionTelemetryCards,
  LOOPBACK_BASE_URL,
  LOOPBACK_HOST,
  summarizeLiveManifestFields,
} from '@/lib/mission/loopback'
import type { LoopbackMode, TelemetryCardModel } from '@/lib/mission/loopback'
import { cn } from '@/lib/utils'
import { useLoopbackNode } from './loopback-context'
import { inputClass } from './ui'

const MODE_BADGE: Record<LoopbackMode, string> = {
  static: 'border-success/40 bg-success/10 text-success',
  connecting: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  live: 'border-primary/40 bg-primary/10 text-primary',
}

const CARD_ICON: Record<TelemetryCardModel['id'], LucideIcon> = {
  'canonical-repos': Database,
  'runtime-mode': ShieldCheck,
  'dnalang-compiler': Layers,
  'qpu-corpus': Activity,
}

/**
 * Workstation telemetry. Defaults strictly to STATIC EVALUATOR MODE (ARCHIVE VERIFIED)
 * so zero loopback probes fire on page load; 127.0.0.1:8788 is contacted only when the
 * operator explicitly clicks "Connect Local Node (127.0.0.1:8788)".
 */
export function LiveStatusPanel() {
  const { state, bearerInput, setBearerInput, connect, disconnect } = useLoopbackNode()
  const [showBearerField, setShowBearerField] = useState(false)
  const cards = buildMissionTelemetryCards(state)
  const liveFields = state.manifest ? summarizeLiveManifestFields(state.manifest) : []
  const tokenVisible = state.requiresToken || showBearerField

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('inline-flex rounded border px-2 py-0.5 font-mono text-[11px]', MODE_BADGE[state.mode])}>
            {state.statusPill}
          </span>
          {state.mode === 'static' ? (
            <span className="font-mono text-[11px] text-muted-foreground">
              STATIC EVALUATOR MODE (ARCHIVE VERIFIED)
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {state.mode !== 'live' && !tokenVisible ? (
            <button
              type="button"
              onClick={() => setShowBearerField(true)}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-muted-foreground hover:text-foreground"
            >
              <KeyRound className="size-3.5" aria-hidden="true" />
              Pairing token
            </button>
          ) : null}

          {state.mode !== 'live' && tokenVisible ? (
            <div className="flex items-center gap-1.5">
              <label className="sr-only" htmlFor="osiris-loopback-pairing">
                Optional bearer pairing token for 127.0.0.1:8788
              </label>
              <input
                id="osiris-loopback-pairing"
                type="password"
                value={bearerInput}
                onChange={(event) => setBearerInput(event.target.value)}
                placeholder="Optional bearer pairing token"
                autoComplete="off"
                spellCheck={false}
                className={cn(inputClass, 'w-52 py-1.5 font-mono text-xs')}
              />
            </div>
          ) : null}

          {state.mode === 'live' ? (
            <button
              type="button"
              onClick={disconnect}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 font-mono text-xs text-foreground hover:border-primary/50"
            >
              <WifiOff className="size-3.5" aria-hidden="true" />
              Disconnect (Return to Static Mode)
            </button>
          ) : (
            <button
              type="button"
              onClick={connect}
              disabled={state.mode === 'connecting'}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-mono text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <PlugZap className="size-3.5" aria-hidden="true" />
              {state.mode === 'connecting' ? 'Connecting…' : `Connect Local Node (${LOOPBACK_HOST})`}
            </button>
          )}
        </div>
      </div>

      {state.diagnostic ? (
        <p
          role="status"
          className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200"
        >
          {state.diagnostic}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => {
          const Icon = CARD_ICON[card.id]
          const isLiveCard = card.sourceBadge === 'LIVE'
          return (
            <section key={card.id} className="rounded-xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-foreground">{card.label}</h3>
                </div>
                <span
                  className={cn(
                    'rounded border px-1.5 py-0.5 font-mono text-[10px]',
                    isLiveCard
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-success/40 bg-success/10 text-success',
                  )}
                >
                  {card.sourceBadge}
                </span>
              </div>
              <p className="font-mono text-sm tabular-nums text-foreground">{card.value}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{card.detail}</p>
            </section>
          )
        })}
      </div>

      {state.mode === 'live' ? (
        <section className="rounded-xl border border-primary/40 bg-card p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Local Node Manifest ({LOOPBACK_HOST}/v1/manifest)
            </h3>
            <span className="rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
              LIVE
            </span>
          </div>
          {liveFields.length > 0 ? (
            <dl className="grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-3">
              {liveFields.map((field) => (
                <div key={field.label}>
                  <dt className="text-muted-foreground">{field.label}</dt>
                  <dd className="text-foreground">{field.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-xs text-muted-foreground">
              Manifest reachable at {LOOPBACK_BASE_URL}; no summary fields were published beyond health confirmation.
            </p>
          )}
        </section>
      ) : null}
    </div>
  )
}
