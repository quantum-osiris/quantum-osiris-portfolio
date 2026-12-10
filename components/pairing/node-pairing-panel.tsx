'use client'

import { Cable, Cloud, Loader2, PlugZap, RotateCw, Unplug } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { NodePairing, PairingStatus } from '@/hooks/use-node-pairing'
import { useNodePairing } from '@/hooks/use-node-pairing'
import { ALPHA_BASELINE, BETA_BASELINE, PUBLISHED_BASELINE_DATE } from '@/lib/pairing/baseline'
import type { NodeAlphaInventory, NodeBetaInventory, ServiceProbe, ServiceState } from '@/lib/pairing/contract'
import { LOOPBACK_SERVICES } from '@/lib/pairing/contract'
import { cn } from '@/lib/utils'

const badge = 'inline-flex w-fit shrink-0 items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-xs leading-5'

const STATUS_COPY: Record<PairingStatus, { label: string; tone: string }> = {
  unpaired: { label: 'Cloud Showcase Mode (Read-Only)', tone: 'border-border bg-secondary text-muted-foreground' },
  pairing: { label: 'Pairing handshake…', tone: 'border-primary/40 bg-primary/15 text-primary' },
  paired: { label: 'Paired · Node Beta + Node Alpha', tone: 'border-success/40 bg-success/15 text-success' },
  failed: { label: 'Cloud Showcase Mode (Read-Only)', tone: 'border-border bg-secondary text-muted-foreground' },
}

/** Compact status for headers; shares pairing state with every other consumer of useNodePairing. */
export function PairingStatusBadge({ status, className }: { status: PairingStatus; className?: string }) {
  const copy = STATUS_COPY[status]
  const Icon = status === 'paired' ? Cable : status === 'pairing' ? Loader2 : Cloud
  return (
    <span className={cn(badge, copy.tone, className)}>
      <Icon className={cn('size-3.5', status === 'pairing' && 'animate-spin')} aria-hidden="true" />
      {copy.label}
    </span>
  )
}

function PairingAction({ pairing }: { pairing: NodePairing }) {
  const { status, pair, unpair } = pairing
  if (status === 'paired') {
    return (
      <Button variant="outline" size="sm" onClick={unpair}>
        <Unplug aria-hidden="true" />
        Unpair
      </Button>
    )
  }
  if (status === 'failed') {
    return (
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={pair}>
          <RotateCw aria-hidden="true" />
          Retry pairing
        </Button>
        <Button variant="ghost" size="sm" onClick={unpair}>
          Stay read-only
        </Button>
      </div>
    )
  }
  return (
    <Button variant="outline" size="sm" onClick={pair} disabled={status === 'pairing'}>
      {status === 'pairing' ? <Loader2 className="animate-spin" aria-hidden="true" /> : <PlugZap aria-hidden="true" />}
      Pair Local OSIRIS Node
    </Button>
  )
}

type Row = { label: string; value: string | null }

function gb(value: number | null) {
  return value === null ? null : `${value} GB`
}

function betaRows(n: NodeBetaInventory): Row[] {
  return [
    { label: 'CPU', value: n.cpu },
    { label: 'Memory', value: n.ramGb === null ? null : `${gb(n.ramGb)}${n.wslCapGb === null ? '' : ` · ${gb(n.wslCapGb)} WSL2 cap`}` },
    { label: 'GPU', value: n.gpu === null ? null : `${n.gpu}${n.vramGb === null ? '' : ` · ${gb(n.vramGb)} VRAM`}` },
    { label: 'OS', value: n.os },
  ]
}

function alphaRows(n: NodeAlphaInventory): Row[] {
  const battery =
    n.batteryPct === null ? null : `${n.batteryPct}%${n.batteryFloorPct === null ? '' : ` · floor ${n.batteryFloorPct}%`}`
  const thermal = n.thermalC === null ? null : `${n.thermalC} °C${n.thermalLimitC === null ? '' : ` · limit ${n.thermalLimitC} °C`}`
  const transport =
    n.transport === null ? null : `${n.transport}${n.connected === null ? '' : n.connected ? ' · connected' : ' · disconnected'}`
  return [
    { label: 'Device', value: n.device === null ? null : `${n.device}${n.modelNumber ? ` · ${n.modelNumber}` : ''}` },
    { label: 'OS', value: n.android },
    { label: 'Transport', value: transport },
    { label: 'Battery', value: battery },
    { label: 'Thermal', value: thermal },
    { label: 'Active model', value: n.activeModel },
  ]
}

function NodeCard({
  title,
  subtitle,
  rows,
  live,
  emptyLabel,
}: {
  title: string
  subtitle: string
  rows: Row[]
  live: boolean
  emptyLabel: string
}) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h4 className="text-sm font-semibold text-foreground">{title}</h4>
          <p className="font-mono text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span
          className={cn(
            badge,
            live ? 'border-success/40 bg-success/15 text-success' : 'border-dashed border-muted-foreground/50 text-muted-foreground',
          )}
        >
          {live ? 'Live receipt' : `Published ${PUBLISHED_BASELINE_DATE}`}
        </span>
      </header>
      <dl className="grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="contents">
            <dt className="font-mono text-xs leading-5 text-muted-foreground">{row.label}</dt>
            <dd className={cn('leading-5', row.value === null ? 'text-muted-foreground/70' : 'text-foreground')}>
              {row.value ?? emptyLabel}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  )
}

const SERVICE_STATE: Record<ServiceState | 'idle', { label: string; dot: string }> = {
  idle: { label: 'Not probed', dot: 'border border-muted-foreground/60' },
  open: { label: 'Answering', dot: 'bg-success' },
  reachable: { label: 'Listening · CORS closed', dot: 'bg-primary' },
  down: { label: 'Not reachable', dot: 'bg-muted-foreground/50' },
}

function ServiceList({ probes }: { probes: ServiceProbe[] | undefined }) {
  return (
    <section aria-labelledby="loopback-services-heading" className="flex flex-col gap-3">
      <h4 id="loopback-services-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Loopback services
      </h4>
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
        {LOOPBACK_SERVICES.map((service) => {
          const probe = probes?.find((p) => p.id === service.id)
          const state = SERVICE_STATE[probe?.state ?? 'idle']
          return (
            <li key={service.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5">
              <div className="flex min-w-0 flex-col">
                <span className="text-sm text-foreground">{service.label}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {service.origin.replace('http://', '')} · Node {service.node === 'beta' ? 'Beta' : 'Alpha'}
                </span>
              </div>
              <span className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span className={cn('size-2 rounded-full', state.dot)} aria-hidden="true" />
                {state.label}
                {probe?.latencyMs != null ? ` · ${probe.latencyMs} ms` : ''}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function StatusNote({ pairing }: { pairing: NodePairing }) {
  const { status, snapshot, problem, stale } = pairing
  if (status === 'paired' && snapshot) {
    const issued = snapshot.inventory.issuedAt ?? snapshot.pairedAt
    return (
      <p className="text-xs leading-relaxed text-muted-foreground">
        {`Receipt issued ${new Date(issued).toLocaleString()} · handshake ${snapshot.roundTripMs} ms`}
        {snapshot.nodeApiVersion ? ` · API ${snapshot.nodeApiVersion}` : ''}
        {snapshot.inventory.receiptSha256 ? ` · sha256 ${snapshot.inventory.receiptSha256.slice(0, 12)}…` : ''}
        {stale ? ' · The node stopped answering; showing the last good receipt.' : ''}
      </p>
    )
  }
  if (status === 'failed') {
    return (
      <p role="status" className="text-xs leading-relaxed text-muted-foreground">
        {`${problem ?? 'Pairing did not complete.'} Pairing needs the OSIRIS node running on this machine and a browser that allows a public page to reach 127.0.0.1. Everything below stays read-only.`}
      </p>
    )
  }
  if (status === 'pairing') {
    return (
      <p role="status" className="text-xs leading-relaxed text-muted-foreground">
        Sending a one-time challenge to 127.0.0.1:8765. Your browser may ask permission to reach devices on your local network.
      </p>
    )
  }
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      You are viewing the published baseline. Pairing runs only in your browser: it challenges a local OSIRIS node on
      127.0.0.1 and never routes through this site&apos;s server.
    </p>
  )
}

export function NodePairingPanel() {
  const pairing = useNodePairing()
  const { status, snapshot } = pairing
  const live = status === 'paired' && snapshot !== undefined
  const beta = live ? snapshot.inventory.beta : BETA_BASELINE
  const alpha = live ? snapshot.inventory.alpha : ALPHA_BASELINE

  return (
    <section aria-labelledby="node-pairing-heading" className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <h3 id="node-pairing-heading" className="text-base font-semibold text-foreground">
            Local OSIRIS nodes
          </h3>
          <div aria-live="polite">
            <PairingStatusBadge status={status} />
          </div>
        </div>
        <PairingAction pairing={pairing} />
      </div>

      <StatusNote pairing={pairing} />

      <div className="grid gap-4 md:grid-cols-2">
        <NodeCard
          title="Node Beta"
          subtitle={`${beta.label ?? 'Workstation'} · engineering node`}
          rows={betaRows(beta)}
          live={live}
          emptyLabel={live ? 'Not reported' : 'Live only'}
        />
        {alpha ? (
          <NodeCard
            title="Node Alpha"
            subtitle="Edge device · ADB-forwarded"
            rows={alphaRows(alpha)}
            live={live}
            emptyLabel={live ? 'Not reported' : 'Live only'}
          />
        ) : (
          <article className="flex flex-col justify-center gap-1 rounded-lg border border-dashed border-border p-4">
            <h4 className="text-sm font-semibold text-foreground">Node Alpha</h4>
            <p className="text-sm text-muted-foreground">Node Beta did not report an attached edge device.</p>
          </article>
        )}
      </div>

      <ServiceList probes={live ? snapshot.services : undefined} />
    </section>
  )
}
