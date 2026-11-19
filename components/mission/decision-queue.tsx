'use client'

import { useState } from 'react'
import Link from 'next/link'

import type { MissionDoc } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useCommand } from '@/hooks/use-mission'
import { decisionQueue } from '@/lib/mission/selectors'
import { GovernanceBadge } from './badges'
import { plural } from './format'
import { TaskDialog } from './task-dialog'
import { EmptyNote, ErrorNote, SectionHeading } from './ui'

const SHOWN = 6

export function DecisionQueue({ doc }: { doc: MissionDoc }) {
  const { run, error, pending } = useCommand()
  const [openTaskId, setOpenTaskId] = useState<string | null>(null)
  const decisions = decisionQueue(doc)
  const shown = decisions.slice(0, SHOWN)

  return (
    <section aria-labelledby="decisions-heading" className="flex flex-col gap-4">
      <SectionHeading
        id="decisions-heading"
        action={
          decisions.length > 0 ? (
            <span className="font-mono text-xs text-muted-foreground">{plural(decisions.length, 'decision')}</span>
          ) : null
        }
      >
        Waiting on you
      </SectionHeading>

      {decisions.length === 0 ? (
        <EmptyNote>Nothing is waiting for your approval or verification.</EmptyNote>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
          {shown.map(({ kind, task, project }) => (
            <li key={task.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-col gap-1.5">
                <p className="text-sm leading-snug text-foreground text-pretty">{task.title}</p>
                <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <GovernanceBadge state={kind === 'approve' ? 'proposed' : 'unverified'} />
                  <Link
                    href={`/projects/${encodeURIComponent(project.id)}`}
                    className="underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {project.name}
                  </Link>
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {kind === 'approve' ? (
                  <Button
                    type="button"
                    size="sm"
                    disabled={pending}
                    aria-label={`Approve: ${task.title}`}
                    onClick={() => run({ type: 'task.approve', id: task.id })}
                  >
                    Approve
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`${kind === 'verify' ? 'Verify' : 'Open'}: ${task.title}`}
                  onClick={() => setOpenTaskId(task.id)}
                >
                  {kind === 'verify' ? 'Verify' : 'Open'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {decisions.length > shown.length ? (
        <p className="text-xs text-muted-foreground">
          {decisions.length - shown.length} more are on their project boards.
        </p>
      ) : null}
      <ErrorNote message={error} />
      {openTaskId ? <TaskDialog taskId={openTaskId} onClose={() => setOpenTaskId(null)} /> : null}
    </section>
  )
}
