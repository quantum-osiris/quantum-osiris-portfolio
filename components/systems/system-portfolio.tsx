import { ArrowDown, ExternalLink, ShieldCheck } from 'lucide-react'

import type { SystemsPageData } from '@/v0-cms.config'

import { EvidenceSection, ExecutionSection, GoalsSection, GuardrailsSection, PipelineSection } from './roadmap-sections'
import { SubstratePanel } from './substrate-panel'

export function SystemPortfolio({ content }: { content: SystemsPageData }) {
  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="systems-title" className="flex flex-col gap-6 border-b border-border pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">{content.eyebrow}</p>
          <span className="inline-flex items-center gap-1.5 rounded border border-success/40 bg-success/10 px-2 py-1 font-mono text-[10px] text-success">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            HUMAN GATES ACTIVE
          </span>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-end">
          <div className="flex max-w-4xl flex-col gap-3">
            <h1 id="systems-title" className="text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl md:text-5xl">
              {content.heroTitle}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">{content.heroCopy}</p>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Source baseline</span>
            <span className="text-sm font-medium text-foreground">{content.baselineDate}</span>
            <a href="#roadmap" className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-success underline-offset-4 hover:underline">
              Explore the gates <ArrowDown className="size-3" aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Project links">
          {content.relatedLinks.slice(0, 3).map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 font-mono text-xs text-foreground transition-colors hover:border-success/40 hover:text-success">
              {link.label}<ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
            </a>
          ))}
        </div>
        <p className="max-w-3xl font-serif text-sm leading-relaxed text-muted-foreground">{content.description}</p>
      </section>

      <SubstratePanel content={content} />
      <PipelineSection data={content.pipeline} />
      <GoalsSection goals={content.goals} />
      <div className="grid gap-10 lg:grid-cols-2">
        <EvidenceSection content={content} />
        <ExecutionSection content={content} />
      </div>
      <GuardrailsSection content={content} />
      <p className="border-t border-border pt-4 font-mono text-[10px] leading-relaxed text-muted-foreground">
        Portfolio snapshot · Source-reported claims remain labeled · No live device connection or quantum execution is performed by this page.
      </p>
    </div>
  )
}
