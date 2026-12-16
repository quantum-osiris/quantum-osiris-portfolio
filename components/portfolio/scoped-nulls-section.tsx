import { AlertTriangle, ExternalLink, Play, ShieldAlert, Workflow } from 'lucide-react'

import { buildQuantumAgentLabReplayUrl } from '@/lib/mission/agentlab'
import type { ForensicAuditRecord } from '@/lib/portfolio-data'
import { FORENSIC_AUDITS, GOVERNANCE_PIPELINE } from '@/lib/portfolio-data'
import { cn } from '@/lib/utils'
import { CopyDigestButton } from './copy-button'

const AUDIT_BADGE: Record<ForensicAuditRecord['verdict'], string> = {
  FALSIFIED_QUARANTINED: 'border-destructive/40 bg-destructive/15 text-destructive',
  ARTIFACT_RESOLVED: 'border-success/40 bg-success/15 text-success',
  SCOPED_NULL: 'border-primary/40 bg-primary/15 text-primary',
  RETRACTED_ERRATUM: 'border-border bg-secondary text-foreground',
}

export function ScopedNullsSection() {
  return (
    <section id="scoped-nulls" aria-labelledby="scoped-nulls-heading" className="scroll-mt-8 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          02 · Scoped Nulls &amp; Forensic Audits
        </p>
        <h2 id="scoped-nulls-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Published Errata, Wire-Level Forensic Recoveries &amp; L0–L8 Firewall Governance
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Null outcomes, simulator artifacts, and retracted early-stage claims are preserved as permanent, hash-locked
          records rather than omitted. Untrusted model or evolutionary proposals pass through deterministic AST and
          physical-claims firewalls before execution or publication.
        </p>
      </div>

      {/* Forensic Audit & Errata Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {FORENSIC_AUDITS.map((audit) => (
          <article key={audit.id} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
            <header className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-primary">
                  <AlertTriangle className="size-3.5" aria-hidden="true" />
                  {audit.code}
                </span>
                <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[10px]', AUDIT_BADGE[audit.verdict])}>
                  {audit.verdict}
                </span>
              </div>
              <h3 className="text-base font-semibold leading-snug text-foreground text-pretty">{audit.title}</h3>
              <p className="font-mono text-[11px] text-muted-foreground">
                Source: {audit.sourcePath}
                {audit.shotsInspected !== null ? ` · ${audit.shotsInspected.toLocaleString('en-US')} shots audited` : ''}
              </p>
            </header>

            <div className="flex flex-col gap-1.5 text-xs leading-relaxed">
              <p className="text-muted-foreground">
                <strong className="font-mono text-[11px] uppercase tracking-wider text-foreground">
                  Diagnosed Mechanism:{' '}
                </strong>
                {audit.defectMechanism}
              </p>
              <p className="text-muted-foreground">
                <strong className="font-mono text-[11px] uppercase tracking-wider text-foreground">
                  Recorded Resolution:{' '}
                </strong>
                {audit.recoveredOrScopedOutcome}
              </p>
            </div>

            {(audit.doiUrl || audit.replayTarget || audit.digests.length > 0) && (
              <footer className="mt-auto flex flex-col gap-2 border-t border-border pt-3 font-mono text-[11px] text-muted-foreground">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {audit.doi && audit.doiUrl ? (
                    <a
                      href={audit.doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center gap-1 text-primary underline-offset-4 hover:underline"
                    >
                      Published Audit DOI {audit.doi}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  ) : null}
                  {audit.replayTarget ? (
                    <a
                      href={buildQuantumAgentLabReplayUrl(audit.replayTarget)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
                    >
                      <Play className="size-3" aria-hidden="true" />
                      Open in Quantum Agent Lab →
                    </a>
                  ) : null}
                </div>
                {audit.digests.map((d) => (
                  <div key={d.label} className="flex items-center justify-between gap-2">
                    <span className="truncate" title={`sha256:${d.sha256}`}>
                      {d.label}: {d.sha256.slice(0, 14)}…
                    </span>
                    <CopyDigestButton value={`sha256:${d.sha256}`} label={d.label} />
                  </div>
                ))}
              </footer>
            )}
          </article>
        ))}
      </div>

      {/* Explicit L0-L8 + SYS-024 + SYS-025 Governance Framing */}
      <div
        id="governance-pipeline"
        className="scroll-mt-8 flex flex-col gap-5 rounded-lg border border-border bg-card p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-3xl flex-col gap-1.5">
            <div className="flex items-center gap-2 font-mono text-xs text-primary">
              <Workflow className="size-4" aria-hidden="true" />
              <span>Explicit Proposal-to-Ledger Governance Architecture</span>
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              L0–L8 Deterministic Pipeline, Claims Firewall (SYS-024) &amp; AST Firewall (SYS-025)
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Generative models never hold execution or epistemic authority. Every untrusted proposal traverses nine
              deterministic stages where policy rejections, scope ceilings, and negative experimental outcomes are
              serialized directly into the append-only ledger.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1 rounded border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-destructive">
              <ShieldAlert className="size-3.5" aria-hidden="true" />
              SYS-024 Claims Firewall
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary">
              <ShieldAlert className="size-3.5" aria-hidden="true" />
              SYS-025 Static AST Gate
            </span>
          </div>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GOVERNANCE_PIPELINE.map((item) => {
            const highlighted = Boolean(item.controlId)
            return (
              <li
                key={item.stage}
                className={cn(
                  'flex flex-col gap-1.5 rounded-md border p-3.5',
                  highlighted ? 'border-primary/45 bg-primary/5' : 'border-border bg-background/60',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {item.stage} · {item.name}
                  </span>
                  {item.controlId ? (
                    <span className="rounded border border-primary/40 bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                      {item.controlId}
                    </span>
                  ) : null}
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">{item.modules}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.invariant}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
