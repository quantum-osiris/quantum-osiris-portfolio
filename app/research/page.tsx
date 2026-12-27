import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ExternalLink } from 'lucide-react'

import { ResearchView } from '@/components/mission/research-view'
import { ResearchBoard } from '@/components/research/research-board'
import { HERON_CAMPAIGNS, OSIRIS_V530_DATASET } from '@/lib/portfolio-data'

export const metadata: Metadata = {
  title: 'Research Log & Preregistered Archive',
  description:
    'Completed research campaigns, formal null results and corrections, and planned 2027 preregistered experiments across IBM Heron r2, BlueQubit, Quantinuum QCCD, and local NCLM substrates.',
}

export default function ResearchPage() {
  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="published-archive-heading" className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-primary">Published Preregistered Baseline</p>
            <h2 id="published-archive-heading" className="mt-1 text-base font-semibold text-foreground">
              Archived Hardware &amp; Dataset Records (Zenodo DOIs)
            </h2>
          </div>
          <Link
            href="/#hardware-benchmarks"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Full benchmark &amp; SHA-256 ledger
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {HERON_CAMPAIGNS.map((c) => (
            <a
              key={c.id}
              href={c.doiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-1 rounded border border-border bg-background/60 p-3 transition-colors hover:border-primary/50"
            >
              <span className="flex items-center justify-between gap-1 font-mono text-[11px] font-semibold text-primary">
                <span>{c.code}</span>
                <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
              </span>
              <span className="font-mono text-xs tabular-nums text-foreground">
                {c.shots.toLocaleString('en-US')} shots
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">{c.headlineMetric}</span>
            </a>
          ))}
          <a
            href={OSIRIS_V530_DATASET.doiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col gap-1 rounded border border-primary/40 bg-primary/5 p-3 transition-colors hover:border-primary"
          >
            <span className="flex items-center justify-between gap-1 font-mono text-[11px] font-semibold text-primary">
              <span>{OSIRIS_V530_DATASET.version}</span>
              <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs tabular-nums text-foreground">73,728 (E4) + 82,944 (E3)</span>
            <span className="font-mono text-[11px] text-muted-foreground">DOI {OSIRIS_V530_DATASET.doi}</span>
          </a>
        </div>
      </section>

      <ResearchBoard />

      <section aria-labelledby="local-workbench-heading" className="flex flex-col gap-4 border-t border-border pt-10">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Operator Workbench · Local Browser Ledger</p>
          <h2 id="local-workbench-heading" className="text-base font-semibold text-foreground">
            Local Research Ledger (Interactive Overlay)
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            The interactive ledger below is stored only in this browser. It starts empty on a fresh visit by design —
            the deterministic program board above is the published record. Use this overlay to draft your own programs,
            hypotheses, and experiments, or to review records proposed from your reports.
          </p>
        </div>
        <ResearchView />
      </section>
    </div>
  )
}
