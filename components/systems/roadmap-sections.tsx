import { ArrowUpRight, Check, CircleDashed, LockKeyhole, ShieldCheck } from 'lucide-react'

import type { SystemsPageData } from '@/v0-cms.config'
import { cn } from '@/lib/utils'

const tierStyle: Record<SystemsPageData['evidenceModel'][number]['tier'], string> = {
  VERIFIED: 'border-success/40 bg-success/10 text-success',
  'AUDIT-REPORTED': 'border-primary/40 bg-primary/10 text-primary',
  CLAIMED: 'border-primary/40 bg-primary/10 text-primary',
  TODO: 'border-dashed border-border text-muted-foreground',
}

const goalStyle: Record<SystemsPageData['goals'][number]['status'], string> = {
  VERIFIED: 'border-success/40 bg-success/10 text-success',
  'AUDIT-REPORTED': 'border-primary/40 bg-primary/10 text-primary',
  CLAIMED: 'border-primary/40 bg-primary/10 text-primary',
  TODO: 'border-dashed border-border text-muted-foreground',
}

export function PipelineSection({ data }: { data: SystemsPageData['pipeline'] }) {
  return (
    <section aria-labelledby="pipeline-heading" className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">02 / Runtime architecture</p>
        <h2 id="pipeline-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Governed execution · L0–L8</h2>
      </div>
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((stage) => {
          const isGate = stage.state === 'GATE' || stage.state === 'HUMAN GATE'
          const Icon = isGate ? LockKeyhole : stage.state === 'REPORTED' ? CircleDashed : Check
          return (
            <li key={stage.code} className="flex min-w-0 gap-3 rounded-lg border border-border bg-card p-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border border-border bg-secondary font-mono text-[10px] text-success">
                {stage.code}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-foreground">{stage.title}</h3>
                  <span className={cn('inline-flex items-center gap-1 font-mono text-[9px]', isGate ? 'text-primary' : stage.state === 'REPORTED' ? 'text-muted-foreground' : 'text-success')}>
                    <Icon className="size-3" aria-hidden="true" />
                    {stage.state}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stage.detail}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function EvidenceSection({ content }: { content: SystemsPageData }) {
  return (
    <section aria-labelledby="evidence-heading" className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">03 / Epistemic contract</p>
        <h2 id="evidence-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Status follows evidence</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {content.evidenceModel.map(({ tier, meaning }) => (
          <article key={tier} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
            <span className={cn('w-fit rounded border px-1.5 py-0.5 font-mono text-[10px]', tierStyle[tier])}>{tier}</span>
            <p className="text-xs leading-relaxed text-muted-foreground">{meaning}</p>
          </article>
        ))}
      </div>
      <p className="rounded-lg border-l-2 border-success/60 bg-card px-4 py-3 font-serif text-sm leading-relaxed text-foreground">
        “Models propose. Deterministic code decides. Evidence establishes truth. Operator authorization defines execution boundaries.”
      </p>
    </section>
  )
}

export function ExecutionSection({ content }: { content: SystemsPageData }) {
  return (
    <section aria-labelledby="execution-heading" className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">04 / Execution labels</p>
        <h2 id="execution-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Name the substrate honestly</h2>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {content.executionClasses.map(({ name, meaning }) => (
          <li key={name} className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border border-success/30 bg-success/10 text-success">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-mono text-[10px] text-foreground">{name}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{meaning}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function GoalsSection({ goals }: { goals: SystemsPageData['goals'] }) {
  return (
    <section id="roadmap" aria-labelledby="goals-heading" className="scroll-mt-8 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">05 / Capability roadmap</p>
          <h2 id="goals-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Five goals, explicit gates</h2>
        </div>
        <p className="font-mono text-[10px] text-muted-foreground">No reported status is independently promoted here</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => (
          <article key={goal.id} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-wider text-success">{goal.id}</span>
              <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[9px]', goalStyle[goal.status])}>{goal.status}</span>
            </div>
            <h3 className="text-base font-semibold text-foreground">{goal.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{goal.summary}</p>
            <dl className="mt-auto flex flex-col gap-2 border-t border-border pt-3">
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">Owner</dt>
                <dd className="mt-0.5 text-xs text-foreground">{goal.owner}</dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">Acceptance gate</dt>
                <dd className="mt-0.5 text-xs leading-relaxed text-foreground">{goal.acceptance}</dd>
              </div>
            </dl>
            <details className="group border-t border-border pt-2">
              <summary className="cursor-pointer text-xs text-muted-foreground marker:text-success hover:text-foreground">Evidence note</summary>
              <p className="pt-2 text-xs leading-relaxed text-muted-foreground">{goal.evidenceNote}</p>
            </details>
          </article>
        ))}
      </div>
    </section>
  )
}

export function GuardrailsSection({ content }: { content: SystemsPageData }) {
  return (
    <section aria-labelledby="guardrails-heading" className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">06 / Non-negotiables</p>
        <h2 id="guardrails-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Authorization is a boundary</h2>
      </div>
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
        {content.guardrails.map((rule) => (
          <li key={rule.title} className="flex gap-3 p-3.5">
            <LockKeyhole className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            <span>
              <span className="block text-sm font-medium text-foreground">{rule.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{rule.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <nav aria-label="Related engineering repositories" className="flex flex-wrap gap-x-4 gap-y-2">
        {content.relatedLinks.map((link) => (
          <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground underline-offset-4 hover:text-success hover:underline">
            {link.label}<ArrowUpRight className="size-3" aria-hidden="true" />
          </a>
        ))}
      </nav>
    </section>
  )
}
