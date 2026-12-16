import { Cpu, ExternalLink, Layers, Lock, Play } from 'lucide-react'

import { buildQuantumAgentLabReplayUrl } from '@/lib/mission/agentlab'
import type { CampaignVerdict, HardwareCampaign } from '@/lib/portfolio-data'
import { HERON_CAMPAIGNS, OSIRIS_V530_DATASET, QUANTUM_BACKENDS } from '@/lib/portfolio-data'
import { cn } from '@/lib/utils'
import { CopyDigestButton } from './copy-button'

const VERDICT_STYLE: Record<CampaignVerdict, string> = {
  SUPPORTED: 'border-success/40 bg-success/15 text-success',
  PARTIAL: 'border-primary/40 bg-primary/15 text-primary',
  SCOPED_NULL: 'border-border bg-secondary text-foreground',
  REFUTED: 'border-destructive/40 bg-destructive/15 text-destructive',
  AUDIT_VERIFIED: 'border-success/40 bg-success/15 text-success',
}

export function HardwareBenchmarksSection() {
  return (
    <section id="hardware-benchmarks" aria-labelledby="hardware-heading" className="scroll-mt-8 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          01 · Verified Hardware &amp; Benchmark Artifacts
        </p>
        <h2 id="hardware-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Preregistered IBM Quantum Heron r2 Campaigns &amp; OSIRIS v5.3.0 Multi-Qubit DD
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Every hardware campaign locks its compiled QPY payload digest prior to job submission, runs with{' '}
          <code className="font-mono text-xs text-foreground">routing_method=&quot;none&quot;</code> and{' '}
          <code className="font-mono text-xs text-foreground">resilience_level=0</code> (zero postselection), and
          reports partial or null pre-registered hypotheses alongside positive suppressions.
        </p>
      </div>

      {/* Processor Family Guardrail Table */}
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[42rem] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-secondary/40 font-mono uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2.5">Backend</th>
              <th className="px-4 py-2.5">Qubits</th>
              <th className="px-4 py-2.5">Processor Family</th>
              <th className="px-4 py-2.5">Native ISA</th>
              <th className="px-4 py-2.5">Portfolio Role &amp; Campaigns</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {QUANTUM_BACKENDS.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-2.5 font-mono font-medium text-foreground">{b.id}</td>
                <td className="px-4 py-2.5 font-mono tabular-nums text-foreground">{b.qubits}Q</td>
                <td className="px-4 py-2.5 font-mono">
                  <span
                    className={cn(
                      'inline-flex rounded border px-1.5 py-0.5 text-[11px]',
                      b.revision === 'Heron r2'
                        ? 'border-primary/40 bg-primary/10 text-primary'
                        : 'border-border bg-secondary text-muted-foreground',
                    )}
                  >
                    IBM {b.revision}
                  </span>
                </td>
                <td className="px-4 py-2.5 font-mono text-muted-foreground">
                  {b.basisGates}
                  {b.clockDtNs ? ` · dt=${b.clockDtNs.toFixed(1)}ns` : ''}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{b.campaignRole}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 4 Featured Heron r2 Campaigns */}
      <div className="grid gap-5 lg:grid-cols-2">
        {HERON_CAMPAIGNS.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>

      {/* Dedicated OSIRIS v5.3.0 Entry */}
      <article
        id="v530-dataset"
        aria-labelledby="v530-heading"
        className="scroll-mt-8 flex flex-col gap-5 rounded-lg border border-primary/35 bg-card p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-3xl flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/15 px-2 py-0.5 text-primary">
                <Layers className="size-3" aria-hidden="true" />
                {OSIRIS_V530_DATASET.version} Dedicated Dataset
              </span>
              <span className="text-muted-foreground">Published {OSIRIS_V530_DATASET.publishedOn}</span>
            </div>
            <h3 id="v530-heading" className="text-lg font-semibold text-foreground text-pretty">
              {OSIRIS_V530_DATASET.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{OSIRIS_V530_DATASET.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={OSIRIS_V530_DATASET.doiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-mono text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              DOI {OSIRIS_V530_DATASET.doi}
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href={OSIRIS_V530_DATASET.erratumDoiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-3 py-1.5 font-mono text-xs text-foreground hover:border-primary/50"
            >
              v5.3.1 Erratum ({OSIRIS_V530_DATASET.erratumDoi})
              <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </a>
            <a
              href={buildQuantumAgentLabReplayUrl(OSIRIS_V530_DATASET.replayTarget)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs text-primary hover:bg-primary/20"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Open in Quantum Agent Lab →
            </a>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {OSIRIS_V530_DATASET.experiments.map((slice) => (
            <div key={slice.id} className="flex flex-col gap-2.5 rounded-md border border-border bg-background/60 p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-foreground">{slice.backend}</span>
                <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[10px]', VERDICT_STYLE[slice.verdict])}>
                  {slice.verdict}
                </span>
              </div>
              <h4 className="text-sm font-medium text-foreground">{slice.experiment}</h4>
              {slice.isaCircuits !== null && slice.shots !== null ? (
                <p className="font-mono text-xs tabular-nums text-primary">
                  {slice.isaCircuits} ISA circuits · {slice.shots.toLocaleString('en-US')} shots
                </p>
              ) : (
                <p className="font-mono text-xs text-primary">Ramsey Beat Coupler Tomography</p>
              )}
              <p className="text-xs leading-relaxed text-muted-foreground">{slice.resultSummary}</p>
              <div className="mt-auto border-t border-border pt-2 font-mono text-[11px] text-muted-foreground">
                <div>Jobs: {slice.jobIds.join(', ')}</div>
                {slice.qpySha256 ? <div className="truncate">QPY sha256:{slice.qpySha256.slice(0, 16)}…</div> : null}
                <a
                  href={buildQuantumAgentLabReplayUrl({
                    campaign: slice.experiment,
                    doi: OSIRIS_V530_DATASET.doi,
                    backend: slice.backend,
                    qpySha256: slice.qpySha256,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                >
                  <Play className="size-3" aria-hidden="true" />
                  Replay in Lab ↗
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            v5.3.0 Published Archive SHA-256 Verification Digests
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {OSIRIS_V530_DATASET.digests.map((d) => (
              <li
                key={d.label}
                className="flex items-center justify-between gap-2 rounded border border-border bg-background/50 px-3 py-1.5 font-mono text-xs"
              >
                <span className="min-w-0 truncate text-foreground" title={`${d.label}: sha256:${d.sha256}`}>
                  {d.label}: <span className="text-muted-foreground">{d.sha256.slice(0, 16)}…</span>
                </span>
                <CopyDigestButton value={`sha256:${d.sha256}`} label={`${d.label} SHA-256`} />
              </li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  )
}

function CampaignCard({ campaign }: { campaign: HardwareCampaign }) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-primary">
            <Cpu className="size-3.5" aria-hidden="true" />
            {campaign.code}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {campaign.evidenceClass}
            </span>
            <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[10px]', VERDICT_STYLE[campaign.verdict])}>
              {campaign.verdict}
            </span>
          </div>
        </div>
        <h3 className="text-base font-semibold leading-snug text-foreground text-pretty">{campaign.title}</h3>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md border border-border bg-background/60 px-3 py-2">
          <span className="font-mono text-lg font-semibold tabular-nums text-foreground">{campaign.headlineMetric}</span>
          <span className="text-xs text-muted-foreground">{campaign.headlineUnit}</span>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-2 font-mono text-xs">
        <div>
          <dt className="text-muted-foreground">Raw QPU Shots</dt>
          <dd className="tabular-nums font-medium text-foreground">{campaign.shots.toLocaleString('en-US')}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Backends</dt>
          <dd className="text-foreground">{campaign.backends.join(', ')}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">Design</dt>
          <dd className="text-foreground">{campaign.circuitsLabel}</dd>
        </div>
      </dl>

      <ul className="flex flex-col gap-1.5 pl-4 text-xs leading-relaxed text-muted-foreground list-disc">
        {campaign.keyFindings.map((finding) => (
          <li key={finding}>{finding}</li>
        ))}
      </ul>

      <div className="rounded-md border border-dashed border-border bg-secondary/25 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        <strong className="font-mono text-[11px] uppercase tracking-wider text-foreground">Scope &amp; Verdict Note: </strong>
        {campaign.scopeBoundary}
      </div>

      <footer className="mt-auto flex flex-col gap-2 border-t border-border pt-3 font-mono text-[11px] text-muted-foreground">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a
            href={campaign.doiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
          >
            DOI {campaign.doi}
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={buildQuantumAgentLabReplayUrl(campaign.replayTarget)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
            >
              <Play className="size-3" aria-hidden="true" />
              Open in Quantum Agent Lab →
            </a>
            {campaign.preregCommit ? (
              <span className="inline-flex items-center gap-1">
                <Lock className="size-3" aria-hidden="true" />
                prereg {campaign.preregCommit}
              </span>
            ) : null}
          </div>
        </div>
        <div className="truncate" title={campaign.jobIds.join(', ')}>
          IBM Jobs: {campaign.jobIds.join(', ')}
        </div>
        {campaign.digests.length > 0 ? (
          <div className="flex flex-col gap-1 pt-1">
            {campaign.digests.map((digest) => (
              <div key={digest.label} className="flex items-center justify-between gap-2">
                <span className="truncate" title={`sha256:${digest.sha256}`}>
                  {digest.label}: {digest.sha256.slice(0, 14)}…
                </span>
                <CopyDigestButton value={`sha256:${digest.sha256}`} label={digest.label} />
              </div>
            ))}
          </div>
        ) : null}
      </footer>
    </article>
  )
}
