'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { ShieldCheck } from 'lucide-react'

import type { GovernanceState, MissionDoc, Project, Task, TaskStatus } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useCommand, useMission } from '@/hooks/use-mission'
import { canEditCriteria, canVerify, governanceState } from '@/lib/mission/governance'
import { GOVERNANCE_MEANING, STATUS_LABEL } from '@/lib/mission/labels'
import { GovernanceBadge } from './badges'
import { EvidenceEditor } from './evidence-editor'
import { formatInstant } from './format'
import { ErrorNote, Field, FormActions, inputClass, Modal, SubHeading, useCloseModal } from './ui'

interface TaskDialogProps {
  /** Open an existing task, or leave out and pass projectId to add a new one. */
  taskId?: string
  projectId?: string
  onClose: () => void
}

export function TaskDialog({ taskId, projectId, onClose }: TaskDialogProps) {
  const { doc } = useMission()
  if (!doc) return null

  if (taskId === undefined) {
    const project = doc.projects.find((candidate) => candidate.id === projectId)
    if (!project) return null
    return (
      <Modal title="New task" description={project.name} onClose={onClose}>
        <TaskFields doc={doc} projectId={project.id} />
      </Modal>
    )
  }

  const task = doc.tasks.find((candidate) => candidate.id === taskId)
  const project = task ? doc.projects.find((candidate) => candidate.id === task.projectId) : undefined
  if (!task || !project) {
    return (
      <Modal title="Task removed" onClose={onClose}>
        <p className="text-sm text-muted-foreground">This task is no longer here.</p>
      </Modal>
    )
  }

  const readOnly = project.archivedAt !== null
  return (
    <Modal title={task.title} description={project.name} onClose={onClose}>
      <div className="flex flex-col gap-6">
        <StatePanel task={task} readOnly={readOnly} />
        <TaskFields doc={doc} projectId={project.id} task={task} readOnly={readOnly} />
        <TaskEvidence task={task} readOnly={readOnly} />
        {task.status === 'done' ? <VerificationPanel task={task} readOnly={readOnly} /> : null}
        {readOnly ? null : <RemoveTask task={task} />}
      </div>
    </Modal>
  )
}

function stateLine(task: Task, state: GovernanceState): string {
  switch (state) {
    case 'proposed':
      return task.sourceRef
        ? `Proposed from: ${task.sourceRef}. Work cannot start until you approve it.`
        : 'Recorded as a proposal. Work cannot start until you approve it.'
    case 'approved':
      return `${GOVERNANCE_MEANING.approved}. Column: ${STATUS_LABEL[task.status]}.`
    case 'unverified':
      return 'Reported done. Nobody has checked evidence for it yet.'
    case 'verified':
      return task.verifiedAt ? `Verified ${formatInstant(task.verifiedAt)}.` : GOVERNANCE_MEANING.verified
  }
}

function StatePanel({ task, readOnly }: { task: Task; readOnly: boolean }) {
  const { run, error, pending } = useCommand()
  const state = governanceState(task)
  const move = (status: TaskStatus) => run({ type: 'task.move', id: task.id, status })

  return (
    <section className="flex flex-col gap-3 rounded-md border border-border bg-background p-3">
      <div className="flex flex-wrap items-center gap-2">
        <GovernanceBadge state={state} />
        <p className="text-sm leading-relaxed text-muted-foreground">{stateLine(task, state)}</p>
      </div>

      {readOnly ? (
        <p className="text-xs text-muted-foreground">This project is archived, so the task cannot be changed.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {state === 'proposed' ? (
            <Button type="button" size="sm" disabled={pending} onClick={() => run({ type: 'task.approve', id: task.id })}>
              Approve
            </Button>
          ) : null}
          {state === 'approved' && task.status === 'todo' ? (
            <Button type="button" size="sm" disabled={pending} onClick={() => move('doing')}>
              Start
            </Button>
          ) : null}
          {state === 'approved' && task.status === 'doing' ? (
            <>
              <Button type="button" size="sm" disabled={pending} onClick={() => move('done')}>
                Mark done
              </Button>
              <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => move('todo')}>
                Back to To do
              </Button>
            </>
          ) : null}
          {state === 'unverified' ? (
            <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => move('doing')}>
              Reopen
            </Button>
          ) : null}
        </div>
      )}
      <ErrorNote message={error} />
    </section>
  )
}

interface TaskFieldsProps {
  doc: MissionDoc
  projectId: Project['id']
  task?: Task
  readOnly?: boolean
}

function TaskFields({ doc, projectId, task, readOnly = false }: TaskFieldsProps) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [title, setTitle] = useState(task?.title ?? '')
  const [doneWhen, setDoneWhen] = useState(task?.doneWhen ?? '')
  const [notes, setNotes] = useState(task?.notes ?? '')
  const [milestoneId, setMilestoneId] = useState(task?.milestoneId ?? '')
  const [asProposal, setAsProposal] = useState(false)

  const milestones = doc.milestones.filter((milestone) => milestone.projectId === projectId)
  const criteriaLocked = task ? !canEditCriteria(task).ok : false
  const unchanged =
    task !== undefined &&
    title.trim() === task.title &&
    doneWhen.trim() === task.doneWhen &&
    notes.trim() === task.notes &&
    (milestoneId || null) === task.milestoneId

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const shared = { milestoneId: milestoneId || null, title, doneWhen, notes }
    if (task) {
      await run({ type: 'task.update', id: task.id, ...shared })
    } else if (await run({ type: 'task.create', projectId, asProposal, ...shared })) {
      close()
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Title">
        <input
          data-autofocus={task ? undefined : true}
          className={inputClass}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
          disabled={readOnly || criteriaLocked}
        />
      </Field>
      <Field
        label="Done when"
        hint={
          criteriaLocked
            ? 'Withdraw the verification to change the title or this test.'
            : 'The test that shows the task is finished. Verification is checked against it.'
        }
      >
        <textarea
          className={inputClass}
          rows={2}
          value={doneWhen}
          onChange={(event) => setDoneWhen(event.target.value)}
          maxLength={1000}
          disabled={readOnly || criteriaLocked}
        />
      </Field>
      <Field label="Notes">
        <textarea
          className={inputClass}
          rows={2}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={4000}
          disabled={readOnly}
        />
      </Field>
      {milestones.length > 0 ? (
        <Field label="Milestone">
          <select
            className={inputClass}
            value={milestoneId}
            onChange={(event) => setMilestoneId(event.target.value)}
            disabled={readOnly}
          >
            <option value="">None</option>
            {milestones.map((milestone) => (
              <option key={milestone.id} value={milestone.id}>
                {milestone.title}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      {task ? null : (
        <label className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-primary"
            checked={asProposal}
            onChange={(event) => setAsProposal(event.target.checked)}
          />
          <span>
            Record as a proposal
            <span className="block text-xs text-muted-foreground">
              It will wait for your approval before work can start. Leave unticked to approve it now.
            </span>
          </span>
        </label>
      )}
      <ErrorNote message={error} />
      {task ? (
        readOnly ? null : (
          <div className="flex justify-end">
            <Button type="submit" variant="outline" disabled={pending || unchanged}>
              Save changes
            </Button>
          </div>
        )
      ) : (
        <FormActions submitLabel="Add task" pending={pending} />
      )}
    </form>
  )
}

function TaskEvidence({ task, readOnly }: { task: Task; readOnly: boolean }) {
  const { dispatch } = useMission()

  const attempt = async (command: Parameters<typeof dispatch>[0]) => {
    try {
      await dispatch(command)
      return null
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'That change could not be made.'
    }
  }

  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5">
      <SubHeading>Evidence</SubHeading>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Something that can be checked: a link, a commit, a file hash, a log path or a receipt.
      </p>
      <EvidenceEditor
        items={task.evidence}
        readOnly={readOnly}
        onAdd={(kind, ref) => attempt({ type: 'task.addEvidence', id: task.id, kind, ref })}
        onRemove={(evidenceId) => attempt({ type: 'task.removeEvidence', id: task.id, evidenceId })}
      />
    </section>
  )
}

function VerificationPanel({ task, readOnly }: { task: Task; readOnly: boolean }) {
  const { run, error, pending } = useCommand()
  const [note, setNote] = useState('')
  const [reason, setReason] = useState('')
  const [withdrawing, setWithdrawing] = useState(false)

  async function verify(event: FormEvent) {
    event.preventDefault()
    if (await run({ type: 'task.verify', id: task.id, note })) setNote('')
  }

  async function withdraw(event: FormEvent) {
    event.preventDefault()
    if (await run({ type: 'task.withdrawVerification', id: task.id, reason })) {
      setReason('')
      setWithdrawing(false)
    }
  }

  if (task.verifiedAt !== null) {
    return (
      <section className="flex flex-col gap-3 border-t border-border pt-5">
        <SubHeading>Verification</SubHeading>
        <p className="text-xs text-muted-foreground">What was checked, {formatInstant(task.verifiedAt)}:</p>
        <p className="whitespace-pre-line rounded-md border border-success/40 bg-success/10 px-3 py-2 text-sm leading-relaxed text-foreground">
          {task.verificationNote}
        </p>
        {readOnly ? null : withdrawing ? (
          <form onSubmit={withdraw} className="flex flex-col gap-3">
            <Field label="Why is the verification being withdrawn?">
              <textarea
                className={inputClass}
                rows={2}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={2000}
                required
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="destructive" size="sm" disabled={pending}>
                Withdraw verification
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setWithdrawing(false)}>
                Keep it
              </Button>
            </div>
          </form>
        ) : (
          <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setWithdrawing(true)}>
            Withdraw verification
          </Button>
        )}
        <ErrorNote message={error} />
      </section>
    )
  }

  const guard = canVerify(task)
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5">
      <SubHeading>Verification</SubHeading>
      {readOnly ? (
        <p className="text-xs text-muted-foreground">Not verified.</p>
      ) : (
        <form onSubmit={verify} className="flex flex-col gap-3">
          <Field
            label="What did you check?"
            hint={task.doneWhen ? `Done when: ${task.doneWhen}` : 'Say what you looked at and what it showed.'}
          >
            <textarea
              className={inputClass}
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={2000}
              required
              disabled={!guard.ok}
            />
          </Field>
          {guard.ok ? null : <p className="text-xs leading-relaxed text-muted-foreground">{guard.reason}</p>}
          <Button type="submit" size="sm" className="self-start" disabled={!guard.ok || pending}>
            <ShieldCheck aria-hidden="true" />
            Verify
          </Button>
        </form>
      )}
      <ErrorNote message={error} />
    </section>
  )
}

function RemoveTask({ task }: { task: Task }) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [confirming, setConfirming] = useState(false)

  async function remove() {
    if (await run({ type: 'task.remove', id: task.id })) close()
  }

  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-foreground">Delete this task? The log keeps a record that it existed.</p>
          <Button type="button" variant="destructive" size="sm" disabled={pending} onClick={remove}>
            Delete
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(false)}>
            Keep it
          </Button>
        </div>
      ) : (
        <Button type="button" variant="ghost" size="sm" className="self-start text-muted-foreground" onClick={() => setConfirming(true)}>
          Delete task
        </Button>
      )}
      <ErrorNote message={error} />
    </section>
  )
}
