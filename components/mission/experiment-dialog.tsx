'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'

import type { EvidenceItem } from './evidence-editor'
import type { EvidenceKind, ExecutionClass, Experiment, Hypothesis, MissionDoc } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useCommand, useMission } from '@/hooks/use-mission'
import { normalizeEvidenceRef, untrustedSourceFor } from '@/lib/mission/evidence'
import { isConfirmatory } from '@/lib/mission/governance'
import { EXECUTION_CLASS_LABEL, EXECUTION_CLASS_MEANING } from '@/lib/mission/labels'
import { EXECUTION_CLASSES } from '@/lib/mission/types'
import { ExecutionClassBadge, Tag } from './badges'
import { EvidenceEditor } from './evidence-editor'
import { formatInstant, localDateTimeValue } from './format'
import { ErrorNote, Field, FormActions, inputClass, Modal, SubHeading, useCloseModal } from './ui'

interface ExperimentDialogProps {
  /** Open an existing record, or leave out and pass programId to record a new one. */
  experimentId?: string
  programId?: string
  onClose: () => void
}

export function ExperimentDialog({ experimentId, programId, onClose }: ExperimentDialogProps) {
  const { doc } = useMission()
  if (!doc) return null

  if (experimentId === undefined) {
    const program = doc.programs.find((candidate) => candidate.id === programId)
    if (!program) return null
    return (
      <Modal title="Record an experiment" description={program.title} onClose={onClose}>
        <ExperimentForm doc={doc} programId={program.id} />
      </Modal>
    )
  }

  const experiment = doc.experiments.find((candidate) => candidate.id === experimentId)
  const program = experiment ? doc.programs.find((candidate) => candidate.id === experiment.programId) : undefined
  if (!experiment || !program) {
    return (
      <Modal title="Experiment removed" onClose={onClose}>
        <p className="text-sm text-muted-foreground">This experiment record is no longer here.</p>
      </Modal>
    )
  }

  return (
    <Modal title={experiment.title} description={program.title} onClose={onClose}>
      <ExperimentDetail doc={doc} experiment={experiment} readOnly={program.archivedAt !== null} />
    </Modal>
  )
}

function timingNote(hypothesis: Hypothesis | undefined, ranAt: string): string | null {
  if (!hypothesis) return null
  if (hypothesis.preRegisteredAt === null) {
    return 'This run will be marked exploratory, because the hypothesis is not pre-registered.'
  }
  const time = Date.parse(ranAt)
  if (Number.isNaN(time)) return null
  return new Date(time).toISOString() > hypothesis.preRegisteredAt
    ? 'This run comes after the pre-registration, so it will count as confirmatory.'
    : 'This run will be marked exploratory, because it ran before the hypothesis was pre-registered.'
}

function ExperimentForm({ doc, programId }: { doc: MissionDoc; programId: string }) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [title, setTitle] = useState('')
  const [ranAt, setRanAt] = useState(() => localDateTimeValue(new Date()))
  const [executionClass, setExecutionClass] = useState<ExecutionClass>('measured')
  const [hypothesisId, setHypothesisId] = useState('')
  const [summary, setSummary] = useState('')
  const [evidence, setEvidence] = useState<EvidenceItem[]>([])

  const hypotheses = doc.hypotheses.filter((hypothesis) => hypothesis.programId === programId)
  const hypothesis = hypotheses.find((candidate) => candidate.id === hypothesisId)
  const timing = timingNote(hypothesis, ranAt)

  async function attach(kind: EvidenceKind, raw: string): Promise<string | null> {
    const normalized = normalizeEvidenceRef(kind, raw)
    if (!normalized.ok) return normalized.reason
    const untrusted = untrustedSourceFor(normalized.ref)
    if (untrusted) return untrusted.reason
    if (evidence.some((item) => item.kind === kind && item.ref === normalized.ref)) {
      return 'That reference is already attached.'
    }
    setEvidence((items) => [...items, { id: `${kind}:${normalized.ref}`, kind, ref: normalized.ref }])
    return null
  }

  async function detach(id: string): Promise<string | null> {
    setEvidence((items) => items.filter((item) => item.id !== id))
    return null
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const time = Date.parse(ranAt)
    const saved = await run({
      type: 'experiment.create',
      programId,
      hypothesisId: hypothesisId || null,
      title,
      ranAt: Number.isNaN(time) ? ranAt : new Date(time).toISOString(),
      executionClass,
      summary,
      evidence: evidence.map(({ kind, ref }) => ({ kind, ref })),
    })
    if (saved) close()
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="When it ran">
          <input
            type="datetime-local"
            className={inputClass}
            value={ranAt}
            onChange={(event) => setRanAt(event.target.value)}
            required
          />
        </Field>
        <Field label="How the result was obtained">
          <select
            className={inputClass}
            value={executionClass}
            onChange={(event) => setExecutionClass(event.target.value as ExecutionClass)}
          >
            {EXECUTION_CLASSES.map((option) => (
              <option key={option} value={option}>
                {EXECUTION_CLASS_LABEL[option]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <p className="-mt-2 text-xs leading-relaxed text-muted-foreground">
        {EXECUTION_CLASS_LABEL[executionClass]}: {EXECUTION_CLASS_MEANING[executionClass].toLowerCase()}.
      </p>

      {hypotheses.length > 0 ? (
        <Field label="Hypothesis it tests" hint={timing ?? undefined}>
          <select className={inputClass} value={hypothesisId} onChange={(event) => setHypothesisId(event.target.value)}>
            <option value="">None</option>
            {hypotheses.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.statement.length > 90 ? `${candidate.statement.slice(0, 90)}…` : candidate.statement}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <Field
        label="What was run and what came out"
        hint="Enter only what was observed. A record cannot be edited afterwards, only withdrawn."
      >
        <textarea
          className={inputClass}
          rows={3}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          maxLength={4000}
          required
        />
      </Field>

      <div className="flex flex-col gap-2">
        <SubHeading>Evidence</SubHeading>
        <p className="text-xs leading-relaxed text-muted-foreground">
          A verdict can only rest on an experiment that has evidence attached.
        </p>
        <EvidenceEditor items={evidence} onAdd={attach} onRemove={detach} />
      </div>

      <ErrorNote message={error} />
      <FormActions submitLabel="Record experiment" pending={pending} />
    </form>
  )
}

function ExperimentDetail({ doc, experiment, readOnly }: { doc: MissionDoc; experiment: Experiment; readOnly: boolean }) {
  const { dispatch } = useMission()
  const { run, error, pending } = useCommand()
  const [reason, setReason] = useState('')
  const [withdrawing, setWithdrawing] = useState(false)
  const hypothesis = doc.hypotheses.find((candidate) => candidate.id === experiment.hypothesisId)
  const withdrawn = experiment.withdrawnAt !== null

  async function attach(kind: EvidenceKind, ref: string): Promise<string | null> {
    try {
      await dispatch({ type: 'experiment.addEvidence', id: experiment.id, kind, ref })
      return null
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'That change could not be made.'
    }
  }

  async function withdraw(event: FormEvent) {
    event.preventDefault()
    if (await run({ type: 'experiment.withdraw', id: experiment.id, reason })) setWithdrawing(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <ExecutionClassBadge executionClass={experiment.executionClass} />
        {withdrawn ? (
          <Tag>Withdrawn</Tag>
        ) : hypothesis ? (
          <Tag emphasis={isConfirmatory(experiment, hypothesis)}>
            {isConfirmatory(experiment, hypothesis) ? 'Confirmatory' : 'Exploratory'}
          </Tag>
        ) : null}
        <span className="font-mono text-xs text-muted-foreground">
          Ran {formatInstant(experiment.ranAt)}, recorded {formatInstant(experiment.createdAt)}
        </span>
      </div>

      {withdrawn ? (
        <p className="rounded-md border border-border bg-background px-3 py-2 text-sm leading-relaxed text-muted-foreground">
          Withdrawn {experiment.withdrawnAt ? formatInstant(experiment.withdrawnAt) : ''}: {experiment.withdrawalReason}
        </p>
      ) : null}

      <section className="flex flex-col gap-1">
        <SubHeading>What was run and what came out</SubHeading>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{experiment.summary}</p>
      </section>

      {hypothesis ? (
        <section className="flex flex-col gap-1">
          <SubHeading>Hypothesis it tests</SubHeading>
          <p className="text-sm leading-relaxed text-muted-foreground">{hypothesis.statement}</p>
        </section>
      ) : null}

      <section className="flex flex-col gap-3 border-t border-border pt-5">
        <SubHeading>Evidence</SubHeading>
        <EvidenceEditor items={experiment.evidence} onAdd={attach} readOnly={readOnly || withdrawn} />
      </section>

      {readOnly || withdrawn ? null : (
        <section className="flex flex-col gap-3 border-t border-border pt-5">
          {withdrawing ? (
            <form onSubmit={withdraw} className="flex flex-col gap-3">
              <Field
                label="Why is this record being withdrawn?"
                hint="It stays in the list, marked withdrawn. A verdict that rested only on it is reset."
              >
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
                  Withdraw record
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setWithdrawing(false)}>
                  Keep it
                </Button>
              </div>
            </form>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-start text-muted-foreground"
              onClick={() => setWithdrawing(true)}
            >
              Withdraw this record
            </Button>
          )}
          <ErrorNote message={error} />
        </section>
      )}
    </div>
  )
}
