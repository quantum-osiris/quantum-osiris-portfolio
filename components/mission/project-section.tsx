'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Flag, Plus } from 'lucide-react'

import type { ProjectOverview } from '@/lib/mission/selectors'
import type { MissionDoc } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { GOVERNANCE_LABEL } from '@/lib/mission/labels'
import { PROPOSAL_BUNDLES } from '@/lib/mission/proposals'
import { activeProjects, archivedProjects, projectOverview } from '@/lib/mission/selectors'
import { cn } from '@/lib/utils'
import { GOVERNANCE_ORDER } from './badges'
import { formatDay } from './format'
import { ImportDialog } from './import-dialog'
import { ProjectDialog } from './project-dialog'
import { EmptyNote, SectionHeading } from './ui'

export function pendingBundle(doc: MissionDoc) {
  return PROPOSAL_BUNDLES.find((bundle) => !doc.importedBundles.includes(bundle.id))
}

export function ProjectSection({ doc }: { doc: MissionDoc }) {
  const [dialog, setDialog] = useState<'new' | 'import' | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const active = activeProjects(doc)
  const archived = archivedProjects(doc)
  const bundle = pendingBundle(doc)

  return (
    <section aria-labelledby="projects-heading" className="flex flex-col gap-4">
      <SectionHeading
        id="projects-heading"
        action={
          <div className="flex flex-wrap gap-2">
            {bundle ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setDialog('import')}>
                Review proposals
              </Button>
            ) : null}
            <Button type="button" size="sm" onClick={() => setDialog('new')}>
              <Plus aria-hidden="true" />
              New project
            </Button>
          </div>
        }
      >
        Projects
      </SectionHeading>

      {active.length === 0 ? (
        <EmptyNote>No active projects. Create one, or restore an archived project.</EmptyNote>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {active.map((project) => (
            <ProjectCard key={project.id} overview={projectOverview(doc, project)} />
          ))}
        </ul>
      )}

      {archived.length > 0 ? (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            aria-expanded={showArchived}
            onClick={() => setShowArchived((shown) => !shown)}
            className="w-fit font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {showArchived ? 'Hide' : 'Show'} archived ({archived.length})
          </button>
          {showArchived ? (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {archived.map((project) => (
                <ProjectCard key={project.id} overview={projectOverview(doc, project)} />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {dialog === 'new' ? <ProjectDialog onClose={() => setDialog(null)} /> : null}
      {dialog === 'import' && bundle ? <ImportDialog bundle={bundle} onClose={() => setDialog(null)} /> : null}
    </section>
  )
}

function ProjectCard({ overview }: { overview: ProjectOverview }) {
  const { project, counts, total, nextMilestone } = overview
  const archived = project.archivedAt !== null

  return (
    <li className={cn(archived && 'opacity-70')}>
      <Link
        href={`/projects/${encodeURIComponent(project.id)}`}
        className="group flex h-full flex-col gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-medium leading-snug text-foreground text-pretty">{project.name}</h3>
          <ArrowUpRight
            className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
            aria-hidden="true"
          />
        </div>

        {project.summary ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 pt-1">
          {total === 0 ? (
            <p className="font-mono text-xs text-muted-foreground">No tasks yet</p>
          ) : (
            <dl className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
              {GOVERNANCE_ORDER.map((state) => (
                <div key={state} className="flex gap-1.5">
                  <dt>{GOVERNANCE_LABEL[state]}</dt>
                  <dd className="tabular-nums text-foreground">{counts[state]}</dd>
                </div>
              ))}
            </dl>
          )}
          {nextMilestone ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Flag className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {nextMilestone.title}
                {nextMilestone.dueOn ? `, due ${formatDay(nextMilestone.dueOn)}` : ''}
              </span>
            </p>
          ) : null}
          {archived ? <p className="font-mono text-xs text-muted-foreground">Archived</p> : null}
        </div>
      </Link>
    </li>
  )
}
