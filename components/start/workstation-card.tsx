'use client'

import { Cpu, Smartphone } from 'lucide-react'

import { useLoopbackNode } from '@/components/mission/loopback-context'
import {
  ARCHITECTURE_EPISTEMIC_NOTE,
  ARCHITECTURE_MANIFEST_SCHEMA,
  ARCHITECTURE_SNAPSHOT_LABEL,
  hydrateSubstrateNodes,
} from '@/lib/start-data'
import { cn } from '@/lib/utils'

const NODE_ICON = {
  'node-beta': Cpu,
  'node-alpha': Smartphone,
} as const

export function WorkstationCard() {
  const { state } = useLoopbackNode()
  const isLive = state.mode === 'live' && state.manifest !== null
  const nodes = hydrateSubstrateNodes(isLive ? state.manifest : null)

  return (
    <section aria-labelledby="node-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Engineering Node · {ARCHITECTURE_MANIFEST_SCHEMA}
          </p>
          <h3 id="node-heading" className="text-base font-semibold text-foreground">
            Dual-Substrate Engineering Mesh ({ARCHITECTURE_MANIFEST_SCHEMA})
          </h3>
        </div>
        <span
          className={cn(
            'inline-flex rounded border px-2 py-0.5 font-mono text-[11px]',
            isLive
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-border bg-secondary text-muted-foreground',
          )}
        >
          {isLive ? 'Live Paired · 127.0.0.1:8788' : ARCHITECTURE_SNAPSHOT_LABEL}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {nodes.map((node) => {
          const Icon = NODE_ICON[node.id] ?? Cpu
          return (
            <article key={node.id} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
                <div className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-primary">{node.role}</p>
                    <h4 className="mt-0.5 font-mono text-sm font-semibold text-foreground">{node.title}</h4>
                  </div>
                </div>
                <span className="rounded border border-border bg-background/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                  {isLive ? 'LIVE + MANIFEST' : 'DEC 2026 SNAPSHOT'}
                </span>
              </div>

              <dl className="flex flex-col gap-3">
                {node.specs.map((spec) => (
                  <div key={spec.label} className="flex flex-col gap-0.5">
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {spec.label}
                    </dt>
                    <dd className="text-xs leading-relaxed text-foreground sm:text-sm">{spec.value}</dd>
                    {spec.detail ? <dd className="text-xs text-muted-foreground">{spec.detail}</dd> : null}
                  </div>
                ))}
              </dl>

              <p className="mt-auto border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                {node.note}
              </p>
            </article>
          )
        })}
      </div>

      <p className="rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        {ARCHITECTURE_EPISTEMIC_NOTE}
      </p>
    </section>
  )
}
