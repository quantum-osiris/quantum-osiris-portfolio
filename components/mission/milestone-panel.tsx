'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus } from 'lucide-react'

import type { MilestoneProgress } from '@/lib/mission/selectors'
import type { Milestone, MissionDoc, Project } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useCommand } from '@/hooks/use-mission'
import { milestoneProgress } from '@/lib/mission/selectors'
import { GovernanceBadge } from './badges'
import { formatDay, plural } from './format'
import { EmptyNote, ErrorNote, Field, FormActions, inputClass, Modal, SectionHeading, useCloseModal } from './ui'

function progressLine(progress: MilestoneProgress): string {
  switch (progress.state) {
    case 'empty':
      return 'No tasks yet'
    case 'open':
      return `${progress.done} of ${plural(progress.total, 'task')} done`
    case 'unverified':
      return `All ${progress.total} done, ${progress.verified} verified`
    case 'verified':
      return `All ${plural(progress.total, 'task')} verified`
  }
}

export function MilestonePanel({ doc, project }: { doc: MissionDoc; project: Project }) {
  const [editing, setEditing] = useState<{ milestone?: Milestone } | null>(null)
  const milestones = doc.milestones.filter((milestone) => milestone.projectId === project.id)
  const readOnly = project.archivedAt !== null

  return (
    <section aria-labelledby="milestones-heading" className="flex flex-col gap-4">
      <SectionHeading
        id="milestones-heading"
        action={
          readOnly ? null : (
            <Button type="button" size="sm" variant="outline" onClick={() => setEditing({})}>
              <Plus aria-hidden="true" />
              New milestone
            </Button>
          )
        }
      >
        Milestones
      </SectionHeading>

      {milestones.length === 0 ? (
        <EmptyNote>No milestones. A milestone is reached when every task on it is done and verified.</EmptyNote>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
          {milestones.map((milestone) => {
            const progress = milestoneProgress(doc, milestone.id)
            const share = progress.total === 0 ? 0 : Math.round((progress.verified / progress.total) * 100)
            return (
              <li key={milestone.id} className="flex flex-col gap-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-sm font-medium text-foreground text-pretty">{milestone.title}</h3>
                    <p className="font-mono text-xs text-muted-foreground">
                      {progressLine(progress)}
                      {milestone.dueOn ? ` · due ${formatDay(milestone.dueOn)}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {progress.state === 'unverified' || progress.state === 'verified' ? (
                      <GovernanceBadge state={progress.state} />
                    ) : null}
                    {readOnly ? null : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit milestone: ${milestone.title}`}
                        onClick={() => setEditing({ milestone })}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>
                {progress.total > 0 ? (
                  <div
                    role="progressbar"
                    aria-label={`Verified tasks on ${milestone.title}`}
                    aria-valuenow={share}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
                  >
                    <div className="h-full rounded-full bg-success" style={{ width: `${share}%` }} />
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      {editing ? (
        <Modal title={editing.milestone ? 'Edit milestone' : 'New milestone'} description={project.name} onClose={() => setEditing(null)}>
          <MilestoneForm projectId={project.id} milestone={editing.milestone} />
        </Modal>
      ) : null}
    </section>
  )
}

function MilestoneForm({ projectId, milestone }: { projectId: string; milestone?: Milestone }) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [title, setTitle] = useState(milestone?.title ?? '')
  const [dueOn, setDueOn] = useState(milestone?.dueOn ?? '')

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const saved = await run(
      milestone
        ? { type: 'milestone.update', id: milestone.id, title, dueOn: dueOn || null }
        : { type: 'milestone.create', projectId, title, dueOn: dueOn || null },
    )
    if (saved) close()
  }

  async function remove() {
    if (milestone && (await run({ type: 'milestone.remove', id: milestone.id }))) close()
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Title">
        <input
          data-autofocus
          className={inputClass}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
        />
      </Field>
      <Field label="Due date" hint="Optional.">
        <input type="date" className={inputClass} value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
      </Field>
      <ErrorNote message={error} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        {milestone ? (
          <Button type="button" variant="ghost" className="text-muted-foreground" disabled={pending} onClick={remove}>
            Remove milestone
          </Button>
        ) : (
          <span />
        )}
        <FormActions submitLabel={milestone ? 'Save changes' : 'Add milestone'} pending={pending} />
      </div>
    </form>
  )
}
