'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Lock } from 'lucide-react'

import type { Hypothesis, MissionDoc, Verdict } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useCommand, useMission, usePreRegistrationDigest } from '@/hooks/use-mission'
import { canPreRegister, canSetVerdict, isConfirmatory, verdictBasis } from '@/lib/mission/governance'
import { VERDICT_LABEL, VERDICT_MEANING } from '@/lib/mission/labels'
import { VERDICTS } from '@/lib/mission/types'
import { ExecutionClassBadge, Tag, VerdictBadge } from './badges'
import { formatInstant } from './format'
import { ErrorNote, Field, FormActions, inputClass, Modal, SubHeading, useCloseModal } from './ui'

interface HypothesisDialogProps {
  /** Open an existing hypothesis, or leave out and pass programId to add a new one. */
  hypothesisId?: string
  programId?: string
  onClose: () => void
}

export function HypothesisDialog({ hypothesisId, programId, onClose }: HypothesisDialogProps) {
  const { doc } = useMission()
  if (!doc) return null

  if (hypothesisId === undefined) {
    const program = doc.programs.find((candidate) => candidate.id === programId)
    if (!program) return null
    return (
      <Modal title="New hypothesis" description={program.title} onClose={onClose}>
        <WordingForm programId={program.id} />
      </Modal>
    )
  }

  const hypothesis = doc.hypotheses.find((candidate) => candidate.id === hypothesisId)
  const program = hypothesis ? doc.programs.find((candidate) => candidate.id === hypothesis.programId) : undefined
  if (!hypothesis || !program) {
    return (
      <Modal title="Hypothesis removed" onClose={onClose}>
        <p className="text-sm text-muted-foreground">This hypothesis is no longer here.</p>
      </Modal>
    )
  }

  const readOnly = program.archivedAt !== null
  return (
    <Modal title="Hypothesis" description={program.title} onClose={onClose}>
      <div className="flex flex-col gap-6">
        {hypothesis.sourceRef ? (
          <p className="text-xs leading-relaxed text-muted-foreground">Proposed from: {hypothesis.sourceRef}.</p>
        ) : null}
        {hypothesis.preRegisteredAt === null ? (
          <WordingForm programId={program.id} hypothesis={hypothesis} readOnly={readOnly} />
        ) : (
          <FrozenWording hypothesis={hypothesis} />
        )}
        <VerdictPanel doc={doc} hypothesis={hypothesis} readOnly={readOnly} />
        <LinkedRuns doc={doc} hypothesis={hypothesis} />
      </div>
    </Modal>
  )
}

function WordingForm({ programId, hypothesis, readOnly = false }: { programId: string; hypothesis?: Hypothesis; readOnly?: boolean }) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const [statement, setStatement] = useState(hypothesis?.statement ?? '')
  const [decisionRule, setDecisionRule] = useState(hypothesis?.decisionRule ?? '')
  const [confirming, setConfirming] = useState(false)

  const unchanged =
    hypothesis !== undefined &&
    statement.trim() === hypothesis.statement &&
    decisionRule.trim() === hypothesis.decisionRule
  const freeze = hypothesis ? canPreRegister(hypothesis) : null

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (hypothesis) {
      await run({ type: 'hypothesis.update', id: hypothesis.id, statement, decisionRule })
    } else if (await run({ type: 'hypothesis.create', programId, statement, decisionRule })) {
      close()
    }
  }

  async function preRegister() {
    if (hypothesis && (await run({ type: 'hypothesis.preregister', id: hypothesis.id }))) setConfirming(false)
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Statement" hint="One claim that an experiment could show to be wrong.">
        <textarea
          data-autofocus={hypothesis ? undefined : true}
          className={inputClass}
          rows={2}
          value={statement}
          onChange={(event) => setStatement(event.target.value)}
          maxLength={1000}
          required
          disabled={readOnly}
        />
      </Field>
      <Field label="Decision rule" hint="How the result will be judged, written before the run. Needed to pre-register.">
        <textarea
          className={inputClass}
          rows={2}
          value={decisionRule}
          onChange={(event) => setDecisionRule(event.target.value)}
          maxLength={2000}
          disabled={readOnly}
        />
      </Field>
      <ErrorNote message={error} />

      {!hypothesis ? (
        <FormActions submitLabel="Add hypothesis" pending={pending} />
      ) : readOnly ? null : (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {confirming ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" disabled={pending} onClick={preRegister}>
                  <Lock aria-hidden="true" />
                  Freeze and pre-register
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!freeze?.ok || !unchanged}
                onClick={() => setConfirming(true)}
              >
                <Lock aria-hidden="true" />
                Pre-register
              </Button>
            )}
            <Button type="submit" variant="outline" disabled={pending || unchanged}>
              Save changes
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {confirming
              ? 'This freezes the statement and decision rule for good. It cannot be undone.'
              : !unchanged
                ? 'Save your changes before pre-registering.'
                : freeze && !freeze.ok
                  ? freeze.reason
                  : 'Pre-registering freezes the wording. Only runs made after that count as confirmatory.'}
          </p>
        </div>
      )}
    </form>
  )
}

function FrozenWording({ hypothesis }: { hypothesis: Hypothesis }) {
  const digest = usePreRegistrationDigest(hypothesis)
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <SubHeading>Statement</SubHeading>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{hypothesis.statement}</p>
      </div>
      <div className="flex flex-col gap-1">
        <SubHeading>Decision rule</SubHeading>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{hypothesis.decisionRule}</p>
      </div>
      <div className="flex flex-col gap-1 rounded-md border border-border bg-background p-3">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3" aria-hidden="true" />
          Pre-registered {hypothesis.preRegisteredAt ? formatInstant(hypothesis.preRegisteredAt) : ''}. The wording is
          frozen.
        </p>
        <p className="break-all font-mono text-xs text-foreground">{digest ?? 'Computing the digest…'}</p>
      </div>
    </section>
  )
}

function VerdictPanel({ doc, hypothesis, readOnly }: { doc: MissionDoc; hypothesis: Hypothesis; readOnly: boolean }) {
  const { run, error, pending } = useCommand()
  const [verdict, setVerdict] = useState<Verdict>(hypothesis.verdict)
  const [note, setNote] = useState('')
  const basis = verdictBasis(hypothesis, doc.experiments)
  const guard = canSetVerdict(hypothesis, verdict, doc.experiments)
  const same = verdict === hypothesis.verdict

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (await run({ type: 'hypothesis.setVerdict', id: hypothesis.id, verdict, note })) setNote('')
  }

  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5">
      <SubHeading>Verdict</SubHeading>
      <div className="flex flex-wrap items-center gap-2">
        <VerdictBadge verdict={hypothesis.verdict} basis={hypothesis.verdict === 'open' ? undefined : basis} />
        <span className="text-xs text-muted-foreground">
          {VERDICT_MEANING[hypothesis.verdict]}
          {hypothesis.verdictAt ? `, recorded ${formatInstant(hypothesis.verdictAt)}` : ''}
        </span>
      </div>
      {hypothesis.verdictNote ? (
        <p className="whitespace-pre-line rounded-md border border-border bg-background px-3 py-2 text-sm leading-relaxed text-foreground">
          {hypothesis.verdictNote}
        </p>
      ) : null}

      {readOnly ? null : (
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <Field label="Change the verdict to">
            <select className={inputClass} value={verdict} onChange={(event) => setVerdict(event.target.value as Verdict)}>
              {VERDICTS.map((option) => (
                <option key={option} value={option}>
                  {VERDICT_LABEL[option]}: {VERDICT_MEANING[option].toLowerCase()}
                </option>
              ))}
            </select>
          </Field>
          {verdict === 'open' ? null : (
            <Field label="What does the verdict rest on?">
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
          )}
          {!guard.ok && !same ? <p className="text-xs leading-relaxed text-muted-foreground">{guard.reason}</p> : null}
          <Button type="submit" size="sm" className="self-start" disabled={!guard.ok || pending}>
            Record verdict
          </Button>
        </form>
      )}
      <ErrorNote message={error} />
    </section>
  )
}

function LinkedRuns({ doc, hypothesis }: { doc: MissionDoc; hypothesis: Hypothesis }) {
  const runs = doc.experiments.filter((experiment) => experiment.hypothesisId === hypothesis.id)
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5">
      <SubHeading>Experiments for this hypothesis</SubHeading>
      {runs.length === 0 ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          None recorded. Record one from the research program and choose this hypothesis.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {runs.map((experiment) => (
            <li
              key={experiment.id}
              className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-background px-3 py-2"
            >
              <span className="min-w-0 flex-1 text-sm text-foreground text-pretty">{experiment.title}</span>
              <ExecutionClassBadge executionClass={experiment.executionClass} />
              {experiment.withdrawnAt !== null ? (
                <Tag>Withdrawn</Tag>
              ) : (
                <Tag emphasis={isConfirmatory(experiment, hypothesis)}>
                  {isConfirmatory(experiment, hypothesis) ? 'Confirmatory' : 'Exploratory'}
                </Tag>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
