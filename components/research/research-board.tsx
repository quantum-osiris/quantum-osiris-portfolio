'use client'

import { useState } from 'react'
import { ExternalLink, FlaskConical } from 'lucide-react'

import {
  DEFAULT_RESEARCH_FILTERS,
  HARDWARE_SUBSTRATES,
  PROGRAM_TRACKS,
  RESEARCH_PROGRAMS,
  RESEARCH_STATUSES,
  countProgramsByStatus,
  filterResearchPrograms,
} from '@/lib/research-data'
import type { ResearchFilters, ResearchProgram } from '@/lib/research-data'
import { cn } from '@/lib/utils'
import { EvidenceBadgeList } from './evidence-badge'

const selectClass =
  'rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30'

export function ResearchBoard() {
  const [filters, setFilters] = useState<ResearchFilters>(DEFAULT_RESEARCH_FILTERS)
  const visible = filterResearchPrograms(RESEARCH_PROGRAMS, filters)
  const counts = countProgramsByStatus(RESEARCH_PROGRAMS)

  return (
    <section aria-labelledby="research-board-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Static Deterministic Ledger · Repo-Committed</p>
        <h2 id="research-board-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Research Programs, Campaigns &amp; Preregistered Roadmap
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Completed campaigns, formal nulls and corrections, and planned 2027 experiments, hydrated deterministically
          from the repository&apos;s typed data layer — no local daemon or browser storage required. Simulator outputs
          are never badged as hardware-validated, and null results remain first-class records.
        </p>
        <p className="font-mono text-[11px] text-muted-foreground">
          {counts.completed} completed · {counts.active} active · {counts.planned} planned / preregistered
        </p>
      </div>

      <form
        aria-label="Filter research programs"
        className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Status</span>
          <select
            className={selectClass}
            value={filters.status}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, status: event.target.value as ResearchFilters['status'] }))
            }
          >
            <option value="all">All statuses</option>
            {RESEARCH_STATUSES.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Hardware substrate</span>
          <select
            className={selectClass}
            value={filters.substrate}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, substrate: event.target.value as ResearchFilters['substrate'] }))
            }
          >
            <option value="all">All substrates</option>
            {HARDWARE_SUBSTRATES.map((substrate) => (
              <option key={substrate} value={substrate}>
                {substrate}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Program track</span>
          <select
            className={selectClass}
            value={filters.track}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, track: event.target.value as ResearchFilters['track'] }))
            }
          >
            <option value="all">All tracks</option>
            {PROGRAM_TRACKS.map((track) => (
              <option key={track} value={track}>
                {track}
              </option>
            ))}
          </select>
        </label>
        <p role="status" className="ml-auto font-mono text-[11px] text-muted-foreground">
          {visible.length} of {RESEARCH_PROGRAMS.length} programs
        </p>
      </form>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
          No programs match the current filters.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {visible.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      )}
    </section>
  )
}

function ProgramCard({ program }: { program: ResearchProgram }) {
  return (
    <article
      id={`program-${program.id}`}
      aria-labelledby={`program-title-${program.id}`}
      className="flex scroll-mt-6 flex-col gap-4 rounded-lg border border-border bg-card p-5"
    >
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3
            id={`program-title-${program.id}`}
            className="flex items-center gap-2 text-base font-semibold text-foreground text-pretty"
          >
            <FlaskConical className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            {program.title}
          </h3>
          <span className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-foreground">
            {program.statusLabel}
          </span>
        </div>
        <EvidenceBadgeList badges={program.badges} />
        <p className="font-mono text-[11px] text-muted-foreground">
          {program.tracks.join(' · ')} — {program.substrates.join(' · ')}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{program.summary}</p>
      </header>

      {program.hypotheses.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h4 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Hypotheses</h4>
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {program.hypotheses.map((hypothesis) => (
              <li key={hypothesis.id} className="flex flex-col gap-2 p-3">
                <p className="text-sm leading-relaxed text-foreground text-pretty">{hypothesis.statement}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <EvidenceBadgeList badges={hypothesis.badges} />
                  <span className="font-mono text-[11px] text-muted-foreground">{hypothesis.verdict}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {program.experiments.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h4 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Experiments</h4>
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {program.experiments.map((experiment) => (
              <li key={experiment.id} className="flex flex-col gap-2 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground text-pretty">{experiment.title}</p>
                  <span
                    className={cn(
                      'rounded border px-1.5 py-0.5 font-mono text-[10px]',
                      experiment.status === 'planned'
                        ? 'border-dashed border-muted-foreground/50 text-muted-foreground'
                        : 'border-border bg-secondary text-foreground',
                    )}
                  >
                    {experiment.statusLabel}
                  </span>
                </div>
                <EvidenceBadgeList badges={experiment.badges} />
                <p className="text-xs leading-relaxed text-muted-foreground text-pretty">{experiment.summary}</p>
                {experiment.metrics.length > 0 ? (
                  <p className="font-mono text-[11px] tabular-nums text-foreground">{experiment.metrics.join(' · ')}</p>
                ) : null}
                {experiment.links.length > 0 ? (
                  <ul className="flex flex-wrap gap-x-4 gap-y-1">
                    {experiment.links.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target={link.href.startsWith('http') ? '_blank' : undefined}
                          rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-primary underline-offset-4 hover:underline"
                        >
                          {link.label}
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {program.links.length > 0 ? (
        <footer className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3">
          {program.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-primary underline-offset-4 hover:underline"
            >
              {link.label}
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          ))}
        </footer>
      ) : null}
    </article>
  )
}
