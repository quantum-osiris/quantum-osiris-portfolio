import { ExternalLink, Network } from 'lucide-react'

import {
  CORPUS_METRICS,
  CROSS_PORTAL_LINKS,
  DUAL_SUBSTRATE_NODES,
  DUAL_SUBSTRATE_PAIRING,
  ECOSYSTEM_REPOS,
  HORUS_RUNTIME_POINTS,
} from '@/lib/horus-ecosystem-data'

/**
 * Phase 1 homepage section: HORUS consolidation & ecosystem refresh
 * (post-December 18, 2026 architecture, Agile Defense Systems LLC · CAGE 9HUP5).
 */
export function HorusConsolidationSection() {
  return (
    <section id="horus-consolidation" aria-labelledby="horus-heading" className="flex scroll-mt-8 flex-col gap-8 border-t border-border pt-12">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Everything We&apos;ve Been Up To · Post-Dec 18, 2026 Architecture
        </p>
        <h2 id="horus-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl text-balance">
          Project HORUS — Unified Runtime &amp; Dual-Substrate Mesh
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Operated by Devin Phillip Davis (Agile Defense Systems LLC · CAGE 9HUP5 · Lexington, KY). HORUS is the
          canonical zero-dependency-core Python runtime and cross-window orchestration successor consolidating
          osiris-cli.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="horus-runtime-heading" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
          <h3 id="horus-runtime-heading" className="text-base font-semibold text-foreground">
            HORUS Unified Runtime
          </h3>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
            {HORUS_RUNTIME_POINTS.map((point) => (
              <li key={point} className="flex gap-2">
                <span aria-hidden="true" className="text-primary">
                  —
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="dual-substrate-heading" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
          <h3 id="dual-substrate-heading" className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Network className="size-4 text-primary" aria-hidden="true" />
            Dual-Substrate Mesh
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {DUAL_SUBSTRATE_NODES.map((node) => (
              <div key={node.id} className="flex flex-col gap-1.5 rounded-md border border-border bg-background/60 p-3">
                <p className="font-mono text-xs font-semibold text-primary">{node.label}</p>
                <p className="text-xs font-medium text-foreground">{node.platform}</p>
                <ul className="flex flex-col gap-0.5 font-mono text-[11px] text-muted-foreground">
                  {node.specs.map((spec) => (
                    <li key={spec}>{spec}</li>
                  ))}
                </ul>
                <p className="mt-auto border-t border-border pt-1.5 text-[11px] leading-relaxed text-muted-foreground">{node.role}</p>
              </div>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{DUAL_SUBSTRATE_PAIRING}</p>
        </section>
      </div>

      <section aria-labelledby="corpus-metrics-heading" className="flex flex-col gap-3">
        <h3 id="corpus-metrics-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Updated Corpus Metrics
        </h3>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CORPUS_METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3.5">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{metric.label}</dt>
              <dd className="font-mono text-xl font-semibold tabular-nums text-foreground">{metric.value}</dd>
              <dd className="text-xs leading-relaxed text-muted-foreground">{metric.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="ecosystem-heading" className="flex flex-col gap-3">
        <h3 id="ecosystem-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Ecosystem &amp; Cross-Portal Integration
        </h3>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {ECOSYSTEM_REPOS.map((repo) => (
            <li key={repo.slug}>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col gap-1 rounded-md border border-border bg-card p-3 transition-colors hover:border-primary/50"
              >
                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-foreground">
                  {repo.slug}
                  <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                </span>
                <span className="text-[11px] leading-relaxed text-muted-foreground">{repo.role}</span>
              </a>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-2">
          {CROSS_PORTAL_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 font-mono text-xs text-foreground transition-colors hover:border-primary/60"
                title={link.detail}
              >
                {link.label}
                <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}
