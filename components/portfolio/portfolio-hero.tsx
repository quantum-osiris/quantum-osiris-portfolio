import { ArrowDownRight, ExternalLink, ShieldCheck } from 'lucide-react'

import { summarizePortfolioKpis } from '@/lib/portfolio-data'

const DOMAIN_JUMP_LINKS = [
  {
    href: '#hardware-benchmarks',
    domain: 'Quantum Hardware',
    label: 'Heron r2 & v5.3.0 Benchmarks',
    detail: 'QEC-001 · HP-004/004B · STAG-XY8 · TMAP-02',
  },
  {
    href: '#zenodo-provenance',
    domain: 'Provenance',
    label: 'Zenodo & RFC 8785 Index',
    detail: 'DOIs · SHA-256 · Live JCS Auditor',
  },
  {
    href: '#scoped-nulls',
    domain: 'Forensic Governance',
    label: 'Scoped Nulls & L0–L8 Audits',
    detail: 'C-000124 · BitArray 624k · SYS-024/025',
  },
  {
    href: '#runtime-pillars',
    domain: 'Core Software',
    label: 'OSIRIS, NCLM & DNA-Lang',
    detail: 'CyberContext · ≤2.0 bpb Gate · Repo Map',
  },
  {
    href: '#systems-context',
    domain: 'Systems & R&D',
    label: 'CAGE 9HUP5, QCCD & X-Labs',
    detail: 'CSEP/DAU · [[72,12,6]] BB · NSF Topic 5',
  },
  {
    href: '#mission-control',
    domain: 'Workstation',
    label: 'Local Mission Control',
    detail: 'Live Node · Task & Prereg Ledger',
  },
] as const

export function PortfolioHero() {
  const kpis = summarizePortfolioKpis()

  return (
    <section aria-labelledby="portfolio-hero-heading" className="flex flex-col gap-6 border-b border-border pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Devin Phillip Davis · Agile Defense Systems LLC (CAGE 9HUP5)
        </p>
        <span className="inline-flex items-center gap-1.5 rounded border border-success/40 bg-success/10 px-2.5 py-1 font-mono text-xs text-success">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Write-ahead SHA-256 · Zero postselection · Nulls published
        </span>
      </div>

      <div className="flex max-w-4xl flex-col gap-3">
        <h1
          id="portfolio-hero-heading"
          className="text-2xl font-semibold tracking-tight text-foreground text-balance sm:text-3xl md:text-4xl"
        >
          Verifiable Quantum Hardware Benchmarks, Forensic Audits &amp; Governed Runtime Architecture
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">
          Technical portfolio anchored strictly around auditable execution artifacts: preregistered 156-qubit IBM Heron
          r2 campaigns (<code className="font-mono text-xs text-foreground">ibm_fez</code>,{' '}
          <code className="font-mono text-xs text-foreground">ibm_marrakesh</code>,{' '}
          <code className="font-mono text-xs text-foreground">ibm_kingston</code>) and 133-qubit Heron r1 wire
          provenance (<code className="font-mono text-xs text-foreground">ibm_torino</code>), published errata and
          wire-level <code className="font-mono text-xs text-foreground">BitArray</code> forensic recoveries, the{' '}
          <code className="font-mono text-xs text-foreground">L0–L8</code> capability-governed runtime,{' '}
          <code className="font-mono text-xs text-foreground">dna::&#125;&#123;::lang</code> multi-target compilation,
          and domain-separated systems engineering tracks.
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <a
          href="https://github.com/quantum-osiris/osiris-cli"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          quantum-osiris/osiris-cli
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
        <a
          href="https://github.com/quantum-osiris/dnalang-core"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/60"
        >
          dnalang-core (v0.4.0)
          <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
        <a
          href="https://doi.org/10.5281/zenodo.24293756"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-2 font-mono text-xs text-foreground transition-colors hover:border-primary/60"
        >
          DOI 10.5281/zenodo.24293756 (QEC-001)
          <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
        <a
          href="https://doi.org/10.5281/zenodo.23983003"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-2 font-mono text-xs text-foreground transition-colors hover:border-primary/60"
        >
          DOI 10.5281/zenodo.23983003 (v5.3.0)
          <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
      </div>

      <dl
        aria-label="Computed artifact ledger metrics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        <div className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Featured Heron r2</dt>
          <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">
            {kpis.featuredHeronShots.toLocaleString('en-US')}
          </dd>
          <dd className="text-xs text-muted-foreground">Raw QPU shots across 4 headline campaigns</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">OSIRIS v5.3.0 E3–E4</dt>
          <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">
            {kpis.v530E3E4Shots.toLocaleString('en-US')}
          </dd>
          <dd className="text-xs text-muted-foreground">73,728 (E4) + 82,944 (E3) + ZZ-Ramsey</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">BitArray Forensic</dt>
          <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">
            {kpis.bitArrayForensicShots.toLocaleString('en-US')}
          </dd>
          <dd className="text-xs text-muted-foreground">50 SamplerV2 payloads (0.0000 TVD parity)</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Canonical Entrypoints</dt>
          <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">{kpis.canonicalRepoCount}</dd>
          <dd className="text-xs text-muted-foreground">Active repos mapped; stale trees flagged</dd>
        </div>
        <div className="col-span-2 flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5 sm:col-span-1">
          <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Runtime Governance</dt>
          <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">
            L0–L{kpis.governanceStageCount - 1}
          </dd>
          <dd className="text-xs text-muted-foreground">SYS-024 Claims · SYS-025 AST · ≤2.0 bpb</dd>
        </div>
      </dl>

      <nav aria-label="Portfolio domain navigation" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {DOMAIN_JUMP_LINKS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="group flex items-start justify-between gap-3 rounded-lg border border-border bg-card/60 p-3 transition-colors hover:border-primary/60 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-primary">{item.domain}</span>
              <span className="text-sm font-medium text-foreground">{item.label}</span>
              <span className="truncate font-mono text-xs text-muted-foreground">{item.detail}</span>
            </span>
            <ArrowDownRight
              className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
              aria-hidden="true"
            />
          </a>
        ))}
      </nav>
    </section>
  )
}
