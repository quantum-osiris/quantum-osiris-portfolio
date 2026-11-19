'use client'

import { useState } from 'react'
import { Flag, Paperclip, Plus } from 'lucide-react'

import type { Command } from '@/lib/mission/reducer'
import type { Milestone, MissionDoc, Project, Task, TaskStatus } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useCommand } from '@/hooks/use-mission'
import { governanceState } from '@/lib/mission/governance'
import { STATUS_LABEL } from '@/lib/mission/labels'
import { projectTasks } from '@/lib/mission/selectors'
import { TASK_STATUSES } from '@/lib/mission/types'
import { GovernanceBadge } from './badges'
import { TaskDialog } from './task-dialog'
import { ErrorNote, SectionHeading } from './ui'

const EMPTY_COLUMN: Record<TaskStatus, string> = {
  todo: 'Nothing waiting.',
  doing: 'Nothing in progress.',
  done: 'Nothing finished yet.',
}

type NextStep = { label: string; command: Command } | { label: string; open: true } | null

/** The one step that moves a task forward from where it is. Anything else is in the task dialog. */
function nextStep(task: Task): NextStep {
  switch (governanceState(task)) {
    case 'proposed':
      return { label: 'Approve', command: { type: 'task.approve', id: task.id } }
    case 'approved':
      return task.status === 'todo'
        ? { label: 'Start', command: { type: 'task.move', id: task.id, status: 'doing' } }
        : { label: 'Mark done', command: { type: 'task.move', id: task.id, status: 'done' } }
    case 'unverified':
      return { label: 'Verify', open: true }
    case 'verified':
      return null
  }
}

export function TaskBoard({ doc, project }: { doc: MissionDoc; project: Project }) {
  const [open, setOpen] = useState<{ taskId?: string } | null>(null)
  const tasks = projectTasks(doc, project.id)
  const milestones = new Map(doc.milestones.map((milestone) => [milestone.id, milestone]))
  const readOnly = project.archivedAt !== null

  return (
    <section aria-labelledby="board-heading" className="flex flex-col gap-4">
      <SectionHeading
        id="board-heading"
        action={
          readOnly ? null : (
            <Button type="button" size="sm" onClick={() => setOpen({})}>
              <Plus aria-hidden="true" />
              New task
            </Button>
          )
        }
      >
        Task board
      </SectionHeading>

      <div className="grid items-start gap-4 md:grid-cols-3">
        {TASK_STATUSES.map((status) => {
          const column = tasks.filter((task) => task.status === status)
          const headingId = `board-column-${status}`
          return (
            <div key={status} className="flex flex-col gap-3 rounded-lg border border-border bg-card/60 p-3">
              <h3 id={headingId} className="flex items-center justify-between px-1 text-sm font-medium text-foreground">
                {STATUS_LABEL[status]}
                <span className="font-mono text-xs font-normal text-muted-foreground">{column.length}</span>
              </h3>
              {column.length === 0 ? (
                <p className="px-1 pb-2 text-xs text-muted-foreground">{EMPTY_COLUMN[status]}</p>
              ) : (
                <ul aria-labelledby={headingId} className="flex flex-col gap-2">
                  {column.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      milestone={task.milestoneId ? milestones.get(task.milestoneId) : undefined}
                      readOnly={readOnly}
                      onOpen={() => setOpen({ taskId: task.id })}
                    />
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      {open ? <TaskDialog taskId={open.taskId} projectId={project.id} onClose={() => setOpen(null)} /> : null}
    </section>
  )
}

interface TaskCardProps {
  task: Task
  milestone: Milestone | undefined
  readOnly: boolean
  onOpen: () => void
}

function TaskCard({ task, milestone, readOnly, onOpen }: TaskCardProps) {
  const { run, error, pending } = useCommand()
  const step = readOnly ? null : nextStep(task)

  return (
    <li className="flex flex-col gap-2 rounded-md border border-border bg-card p-3">
      <button
        type="button"
        onClick={onOpen}
        className="rounded-sm text-left text-sm leading-snug text-foreground text-pretty underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
      >
        {task.title}
      </button>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <GovernanceBadge state={governanceState(task)} />
        {milestone ? (
          <span className="inline-flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
            <Flag className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{milestone.title}</span>
          </span>
        ) : null}
        {task.evidence.length > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Paperclip className="size-3" aria-hidden="true" />
            <span className="sr-only">Evidence attached:</span>
            {task.evidence.length}
          </span>
        ) : null}
      </div>

      {step ? (
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="self-start"
          disabled={pending}
          aria-label={`${step.label}: ${task.title}`}
          onClick={() => ('open' in step ? onOpen() : run(step.command))}
        >
          {step.label}
        </Button>
      ) : null}
      <ErrorNote message={error} />
    </li>
  )
}
