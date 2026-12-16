'use client'

import { useState } from 'react'
import { Calculator, ExternalLink, FileCheck2, Play, Search } from 'lucide-react'

import { buildQuantumAgentLabReplayUrl, verifyRfc8785PayloadForReplay } from '@/lib/mission/agentlab'
import type { Rfc8785ReplayVerification } from '@/lib/mission/agentlab'
import type { ZenodoCategory } from '@/lib/portfolio-data'
import { PROVENANCE_VERIFICATION_NOTES, ZENODO_DEPOSITS } from '@/lib/portfolio-data'
import { cn } from '@/lib/utils'
import { inputClass } from '@/components/mission/ui'
import { CopyDigestButton } from './copy-button'

const CATEGORY_FILTERS: readonly { id: 'all' | ZenodoCategory; label: string }[] = [
  { id: 'all', label: 'All deposits' },
  { id: 'hardware', label: 'Hardware QPU' },
  { id: 'dataset', label: 'Datasets' },
  { id: 'forensic-errata', label: 'Forensics & Errata' },
  { id: 'software', label: 'Software Releases' },
  { id: 'theory-qec', label: 'QCCD & qLDPC' },
]

const CATEGORY_BADGE: Record<ZenodoCategory, string> = {
  hardware: 'border-success/40 bg-success/10 text-success',
  dataset: 'border-primary/40 bg-primary/10 text-primary',
  'forensic-errata': 'border-destructive/40 bg-destructive/10 text-destructive',
  software: 'border-border bg-secondary text-foreground',
  'theory-qec': 'border-border bg-background text-muted-foreground',
}

const SAMPLE_MANIFEST_JSON = JSON.stringify(
  {
    schema: 'osiris.dnalang.pcid.v1',
    campaign: 'OSIRIS-QEC-001',
    backend: 'ibm_fez',
    shots: 393216,
    qpy_sha256: '357a29ad2746e2be94522702516dce3e04319894c1dc981596c9a3640041c056',
    zenodo_doi: '10.5281/zenodo.24293756',
  },
  null,
  2,
)

export function ZenodoProvenanceSection() {
  const [category, setCategory] = useState<'all' | ZenodoCategory>('all')
  const [query, setQuery] = useState('')
  const [manifestInput, setManifestInput] = useState(SAMPLE_MANIFEST_JSON)
  const [auditOutput, setAuditOutput] = useState<Rfc8785ReplayVerification | null>(null)

  const trimmedQuery = query.trim().toLowerCase()
  const filtered = ZENODO_DEPOSITS.filter((item) => {
    if (category !== 'all' && item.category !== category) return false
    if (!trimmedQuery) return true
    return (
      item.title.toLowerCase().includes(trimmedQuery) ||
      item.doi.toLowerCase().includes(trimmedQuery) ||
      item.versionLabel.toLowerCase().includes(trimmedQuery) ||
      item.scopeNote.toLowerCase().includes(trimmedQuery)
    )
  })

  async function computeCanonicalDigest() {
    const result = await verifyRfc8785PayloadForReplay(manifestInput)
    setAuditOutput(result)
  }

  return (
    <section id="zenodo-provenance" aria-labelledby="zenodo-heading" className="scroll-mt-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Zenodo &amp; Deterministic Provenance Index
        </p>
        <h2 id="zenodo-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Published Zenodo DOIs, SHA-256 Bundles &amp; RFC 8785 Verification
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Direct DOI index spanning hardware campaigns, multi-qubit DD datasets (<code className="font-mono text-xs text-foreground">v5.3.0</code>),
          runtime milestones (including <code className="font-mono text-xs text-foreground">v4.5.0</code>{' '}
          <code className="font-mono text-xs text-foreground">10.5281/zenodo.23237123</code> and{' '}
          <code className="font-mono text-xs text-foreground">v4.5.3</code>{' '}
          <code className="font-mono text-xs text-foreground">10.5281/zenodo.23257201</code>), and published errata.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter Zenodo deposits by category">
            {CATEGORY_FILTERS.map((f) => {
              const active = category === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(f.id)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground',
                  )}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by DOI, version, backend…"
              aria-label="Search Zenodo deposits"
              className={cn(inputClass, 'py-1.5 pl-8 font-mono text-xs')}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border font-mono uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 pr-3">Date</th>
                <th className="px-3 py-2.5">Release / Tag</th>
                <th className="px-3 py-2.5">DOI</th>
                <th className="px-3 py-2.5">Artifact &amp; Scope Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-muted-foreground">
                    No Zenodo deposits match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr key={rec.recordId} className="align-top">
                    <td className="whitespace-nowrap py-3 pr-3 font-mono tabular-nums text-muted-foreground">
                      {rec.publishedOn}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span className={cn('inline-flex rounded border px-1.5 py-0.5 font-mono text-[11px]', CATEGORY_BADGE[rec.category])}>
                        {rec.versionLabel}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono">
                      <a
                        href={rec.doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                      >
                        {rec.doi}
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-foreground">{rec.title}</div>
                      <div className="mt-0.5 text-muted-foreground">{rec.scopeNote}</div>
                      {rec.sha256 ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                          <span>
                            {rec.artifactLabel ?? 'Bundle'}: sha256:{rec.sha256.slice(0, 18)}…
                          </span>
                          <CopyDigestButton value={`sha256:${rec.sha256}`} label={`${rec.versionLabel} SHA-256`} />
                        </div>
                      ) : null}
                      {rec.replayTarget ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <a
                            href={buildQuantumAgentLabReplayUrl(rec.replayTarget)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-primary underline-offset-4 hover:underline"
                          >
                            <Play className="size-3" aria-hidden="true" />
                            Replay in Lab ↗
                          </a>
                          {rec.versionLabel === 'osiris-qdecode v1.1.0' ? (
                            <a
                              href={buildQuantumAgentLabReplayUrl(rec.replayTarget)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary hover:bg-primary/20"
                            >
                              Open in Quantum Agent Lab →
                            </a>
                          ) : null}
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deterministic SHA-256 & RFC 8785 Verification Guide + In-Browser Verifier */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <FileCheck2 className="size-4 text-primary" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">{PROVENANCE_VERIFICATION_NOTES.canonicalProfile}</h3>
          </div>
          <ul className="flex flex-col gap-2 pl-4 text-xs leading-relaxed text-muted-foreground list-disc">
            {PROVENANCE_VERIFICATION_NOTES.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Deterministic Audit Commands
            </p>
            {PROVENANCE_VERIFICATION_NOTES.cliCommands.map((item) => (
              <div key={item.label} className="flex flex-col gap-1 rounded border border-border bg-background/60 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">{item.label}</span>
                  <CopyDigestButton value={item.command} label={item.label} />
                </div>
                <code className="overflow-x-auto font-mono text-[11px] text-muted-foreground">{item.command}</code>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calculator className="size-4 text-primary" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-foreground">Live Browser RFC 8785 + SHA-256 Verifier</h3>
            </div>
            <button
              type="button"
              onClick={computeCanonicalDigest}
              className="rounded-md bg-primary px-3 py-1 font-mono text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Canonicalize &amp; Hash
            </button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Runs the portfolio&apos;s <code className="font-mono text-foreground">canonicalize()</code> + WebCrypto{' '}
            <code className="font-mono text-foreground">SHA-256</code> engine locally in your browser. Try reordering
            keys or inserting a float (e.g., <code className="font-mono text-foreground">0.5</code>) to observe
            fail-closed JCS enforcement.
          </p>
          <label className="flex flex-col gap-1">
            <span className="sr-only">JSON payload to canonicalize</span>
            <textarea
              rows={7}
              value={manifestInput}
              onChange={(e) => {
                setManifestInput(e.target.value)
                setAuditOutput(null)
              }}
              spellCheck={false}
              className={cn(inputClass, 'font-mono text-xs leading-relaxed')}
            />
          </label>
          {auditOutput ? (
            !auditOutput.ok ? (
              <p role="alert" className="rounded border border-destructive/40 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive">
                Rejected: {auditOutput.error}
              </p>
            ) : (
              <div className="flex flex-col gap-2 rounded border border-success/40 bg-success/10 p-3 font-mono text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-success">{auditOutput.sha256}</span>
                  <CopyDigestButton value={auditOutput.sha256} label="computed SHA-256" />
                </div>
                <div className="break-all text-[11px] text-muted-foreground">
                  JCS bytes: <span className="text-foreground">{auditOutput.canonical}</span>
                </div>
                <a
                  href={auditOutput.replayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-1.5 rounded border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary hover:bg-primary/20"
                >
                  <Play className="size-3" aria-hidden="true" />
                  Replay Verified PCID in Quantum Agent Lab →
                </a>
              </div>
            )
          ) : null}
        </div>
      </div>
    </section>
  )
}
