'use client'

import { useState } from 'react'

import {
  DEFAULT_MISSION_CONTROL_FILTERS,
  EPICS,
  KANBAN_LANES,
  PRIORITY_LEVELS,
  WORK_PACKAGES,
  filterWorkPackages,
  workPackagesByLane,
} from '@/lib/mission-control-data'
import type { MissionControlFilters, PriorityId, WorkPackage } from '@/lib/mission-control-data'
import { cn } from '@/lib/utils'

const selectClass =
  'rounded-md border border-input bg-background px-2.5 py-1.5 font-mono text-xs text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30'

const PRIORITY_TONE: Record<PriorityId, string> = {
  P0: 'border-destructive/40 bg-destructive/10 text-destructive',
  P1: 'border-primary/40 bg-primary/10 text-primary',
  P2: 'border-border bg-secondary text-muted-foreground',
}

export function MissionControlBoard() {
  const [filters, setFilters] = useState<MissionControlFilters>(DEFAULT_MISSION_CONTROL_FILTERS)
  const visible = filterWorkPackages(WORK_PACKAGES, filters)
  const byLane = workPackagesByLane(visible)

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="epics-heading" className="flex flex-col gap-4">
        <h2 id="epics-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Program Epics
        </h2>
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {EPICS.map((epic) => (
            <li key={epic.id} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
              <p className="font-mono text-xs font-semibold text-primary">{epic.id}</p>
              <h3 className="text-sm font-semibold text-foreground text-pretty">{epic.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground text-pretty">{epic.summary}</p>
              <p className="mt-auto flex flex-wrap gap-x-3 gap-y-1 border-t border-border pt-2 font-mono text-[10px] text-muted-foreground">
                {epic.repos.map((repo) => (
                  <span key={repo}>{repo}</span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sprint-board-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="sprint-board-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Sprint Kanban &amp; Work Packages
          </h2>
          <p role="status" className="font-mono text-[11px] text-muted-foreground">
            {visible.length} of {WORK_PACKAGES.length} work packages
          </p>
        </div>

        <form
          aria-label="Filter work packages"
          className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Lane</span>
            <select
              className={selectClass}
              value={filters.lane}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, lane: event.target.value as MissionControlFilters['lane'] }))
              }
            >
              <option value="all">All lanes</option>
              {KANBAN_LANES.map((lane) => (
                <option key={lane.id} value={lane.id}>
                  {lane.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Priority</span>
            <select
              className={selectClass}
              value={filters.priority}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, priority: event.target.value as MissionControlFilters['priority'] }))
              }
            >
              <option value="all">All priorities</option>
              {PRIORITY_LEVELS.map((priority) => (
                <option key={priority.id} value={priority.id}>
                  {priority.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Epic</span>
            <select
              className={selectClass}
              value={filters.epic}
              onChange={(event) => setFilters((prev) => ({ ...prev, epic: event.target.value }))}
            >
              <option value="all">All epics</option>
              {EPICS.map((epic) => (
                <option key={epic.id} value={epic.id}>
                  {epic.id}
                </option>
              ))}
            </select>
          </label>
        </form>

        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
          {KANBAN_LANES.map((lane) => (
            <section
              key={lane.id}
              aria-label={`${lane.label} lane`}
              className="flex flex-col gap-3 rounded-lg border border-border bg-card/60 p-3"
            >
              <header className="flex flex-col gap-0.5">
                <h3 className="text-sm font-semibold text-foreground">{lane.label}</h3>
                <p className="font-mono text-[10px] text-muted-foreground">{lane.hint}</p>
                <p className="font-mono text-[10px] tabular-nums text-muted-foreground">{byLane[lane.id].length} items</p>
              </header>
              <ul className="flex flex-col gap-2">
                {byLane[lane.id].map((wp) => (
                  <li key={wp.id}>
                    <WorkPackageCard wp={wp} />
                  </li>
                ))}
                {byLane[lane.id].length === 0 ? (
                  <li className="rounded border border-dashed border-border px-3 py-4 text-center font-mono text-[10px] text-muted-foreground">
                    No work packages match
                  </li>
                ) : null}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="priority-matrix-heading" className="flex flex-col gap-4">
        <h2 id="priority-matrix-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Priority Matrix &amp; Tool-Boundary Governance
        </h2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse text-left text-xs">
            <caption className="sr-only">
              Work packages with priority, repository, verification gate, assigned runner, and evidence artifact
            </caption>
            <thead>
              <tr className="border-b border-border bg-card font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Priority</th>
                <th scope="col" className="px-3 py-2 font-medium">Work Package</th>
                <th scope="col" className="px-3 py-2 font-medium">Repository</th>
                <th scope="col" className="px-3 py-2 font-medium">Verification Gate</th>
                <th scope="col" className="px-3 py-2 font-medium">Assigned Runner / Role</th>
                <th scope="col" className="px-3 py-2 font-medium">Evidence Artifact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((wp) => (
                <tr key={wp.id} className="bg-background/40 align-top">
                  <td className="px-3 py-2">
                    <span className={cn('inline-flex rounded border px-1.5 py-0.5 font-mono text-[10px]', PRIORITY_TONE[wp.priority])}>
                      {wp.priority}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="block font-medium text-foreground text-pretty">{wp.title}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {wp.id} · {wp.epicId}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">{wp.repo}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-foreground">{wp.gate}</td>
                  <td className="px-3 py-2 text-muted-foreground">{wp.runner}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">{wp.evidence}</td>
                </tr>
              ))}
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                    No work packages match the current filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function WorkPackageCard({ wp }: { wp: WorkPackage }) {
  return (
    <article className="flex flex-col gap-1.5 rounded-md border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-muted-foreground">{wp.id}</span>
        <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[10px]', PRIORITY_TONE[wp.priority])}>{wp.priority}</span>
      </div>
      <h4 className="text-xs font-medium leading-snug text-foreground text-pretty">{wp.title}</h4>
      <p className="font-mono text-[10px] text-muted-foreground">
        {wp.repo} · gate {wp.gate}
      </p>
      <p className="font-mono text-[10px] text-muted-foreground">{wp.runner}</p>
    </article>
  )
}
