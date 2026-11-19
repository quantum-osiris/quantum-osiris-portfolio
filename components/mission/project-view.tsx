'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Archive, ArchiveRestore, ArrowLeft, CodeXml, Pencil, SquareTerminal } from 'lucide-react'

import { Button, buttonVariants } from '@/components/ui/button'
import { useCommand, useMission } from '@/hooks/use-mission'
import { ideUrl } from '@/lib/mission/ide'
import { GOVERNANCE_LABEL } from '@/lib/mission/labels'
import { projectOverview } from '@/lib/mission/selectors'
import { ActivityFeed } from './activity-feed'
import { GOVERNANCE_ORDER } from './badges'
import { formatInstant } from './format'
import { MilestonePanel } from './milestone-panel'
import { ProjectDialog } from './project-dialog'
import { ProjectResearch } from './project-research'
import { StoreProblem } from './store-problem'
import { TaskBoard } from './task-board'
import { EmptyNote, ErrorNote, LoadingNote } from './ui'
import { useIdeBaseUrl } from './workspace-launcher'

const backLink =
  'inline-flex w-fit items-center gap-1.5 font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline'

export function ProjectView({ projectId }: { projectId: string }) {
  const { doc, error } = useMission()
  const { run, error: commandError, pending } = useCommand()
  const ideBase = useIdeBaseUrl()
  const [editing, setEditing] = useState(false)

  if (error) return <StoreProblem error={error} />
  if (!doc) return <LoadingNote />

  const project = doc.projects.find((candidate) => candidate.id === projectId)
  if (!project) {
    return (
      <div className="flex flex-col gap-6">
        <Link href="/" className={backLink}>
          <ArrowLeft className="size-3" aria-hidden="true" />
          Overview
        </Link>
        <EmptyNote>
          This project is not in this browser&apos;s records. It may have been created in another browser, or the
          records were replaced by a backup.
        </EmptyNote>
      </div>
    )
  }

  const archived = project.archivedAt !== null
  const { counts, total } = projectOverview(doc, project)

  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-5">
        <Link href="/" className={backLink}>
          <ArrowLeft className="size-3" aria-hidden="true" />
          Overview
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-3xl flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">{project.name}</h1>
            {project.summary ? (
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{project.summary}</p>
            ) : null}
            {project.sourceRef ? (
              <p className="font-mono text-xs text-muted-foreground">Proposed from: {project.sourceRef}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={ideUrl(ideBase, '/ide-platform/editor')}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <CodeXml aria-hidden="true" />
              Open editor
            </a>
            <a
              href={ideUrl(ideBase, '/ide-platform/terminal')}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <SquareTerminal aria-hidden="true" />
              Open terminal
            </a>
            {archived ? null : (
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(true)}>
                <Pencil aria-hidden="true" />
                Edit
              </Button>
            )}
            {archived ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => run({ type: 'project.restore', id: project.id })}
              >
                <ArchiveRestore aria-hidden="true" />
                Restore
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => run({ type: 'project.archive', id: project.id })}
              >
                <Archive aria-hidden="true" />
                Archive
              </Button>
            )}
          </div>
        </div>
        <ErrorNote message={commandError} />

        {archived && project.archivedAt ? (
          <p className="rounded-md border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
            Archived {formatInstant(project.archivedAt)}. Its records are kept and cannot be changed until it is
            restored.
          </p>
        ) : null}

        {total > 0 ? (
          <dl className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-muted-foreground">
            {GOVERNANCE_ORDER.map((state) => (
              <div key={state} className="flex gap-1.5">
                <dt>{GOVERNANCE_LABEL[state]}</dt>
                <dd className="tabular-nums text-foreground">{counts[state]}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </header>

      <TaskBoard doc={doc} project={project} />
      <MilestonePanel doc={doc} project={project} />
      <ProjectResearch doc={doc} project={project} />
      <ActivityFeed doc={doc} projectId={project.id} headingId="project-activity-heading" title="Project activity" limit={10} />

      {editing ? <ProjectDialog project={project} onClose={() => setEditing(false)} /> : null}
    </div>
  )
}
