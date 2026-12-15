'use client'

import { useState } from 'react'
import { ArrowLeftRight, Laptop, Smartphone } from 'lucide-react'

import type { SystemsPageData } from '@/v0-cms.config'
import { cn } from '@/lib/utils'

const views = [
  { id: 'beta', label: 'BETA' },
  { id: 'alpha', label: 'ALPHA' },
  { id: 'link', label: 'LINK' },
] as const

type SubstrateView = (typeof views)[number]['id']

function EvidenceTag({ value }: { value: SystemsPageData['beta']['evidence'] }) {
  const styles: Record<SystemsPageData['beta']['evidence'], string> = {
    VERIFIED: 'border-success/40 bg-success/10 text-success',
    'AUDIT-REPORTED': 'border-primary/40 bg-primary/10 text-primary',
    CLAIMED: 'border-primary/40 bg-primary/10 text-primary',
    TODO: 'border-dashed border-border text-muted-foreground',
  }
  return <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[10px]', styles[value])}>{value}</span>
}

function NodeCard({
  node,
  kind,
  active,
}: {
  node: SystemsPageData['beta']
  kind: 'beta' | 'alpha'
  active: boolean
}) {
  const Icon = kind === 'beta' ? Laptop : Smartphone
  return (
    <article
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 transition-colors sm:p-5',
        active ? 'border-success/50 shadow-[0_0_0_1px_var(--success)/12]' : 'border-border',
      )}
      aria-current={active ? 'true' : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-secondary text-success">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wider text-success">{node.label}</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">{node.name}</h3>
          </div>
        </div>
        <EvidenceTag value={node.evidence} />
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{node.description}</p>
      <ul className="flex flex-col gap-2 border-t border-border pt-3">
        {node.specs.map((spec) => (
          <li key={spec} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-success" aria-hidden="true" />
            <span>{spec}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

export function SubstratePanel({ content }: { content: SystemsPageData }) {
  const [view, setView] = useState<SubstrateView>('link')
  const betaActive = view === 'beta' || view === 'link'
  const alphaActive = view === 'alpha' || view === 'link'

  return (
    <section aria-labelledby="substrates-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">01 / Substrate topology</p>
          <h2 id="substrates-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Two nodes. One governed boundary.</h2>
        </div>
        <div role="group" aria-label="Focus the substrate map" className="flex gap-1 rounded-lg border border-border bg-background p-1">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={view === item.id}
              onClick={() => setView(item.id)}
              className={cn(
                'rounded-md px-2.5 py-1.5 font-mono text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                view === item.id ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card/60 p-3 sm:p-4">
        <div className="grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center md:gap-4">
          <NodeCard node={content.beta} kind="beta" active={betaActive} />
          <div className="flex items-center justify-center gap-2 md:flex-col">
            <div className="h-7 w-px bg-border md:h-px md:w-12" aria-hidden="true" />
            <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[9px] text-muted-foreground">
              <ArrowLeftRight className="size-3 text-success" aria-hidden="true" />
              {content.pairingLabel}
            </span>
            <div className="h-7 w-px bg-border md:h-px md:w-12" aria-hidden="true" />
          </div>
          <NodeCard node={content.alpha} kind="alpha" active={alphaActive} />
        </div>
        <p className="mt-3 px-1 font-mono text-[10px] leading-relaxed text-muted-foreground" aria-live="polite">
          {view === 'beta' && 'Focus: Node Beta. Local hardware and service state have not been probed by this page.'}
          {view === 'alpha' && 'Focus: Node Alpha. Device connectivity and health have not been probed by this page.'}
          {view === 'link' && 'Link view: pairing remains an operator-approved capability, not a live connection.'}
        </p>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{content.sourceNote}</p>
    </section>
  )
}
