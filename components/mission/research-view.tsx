'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Archive, ArchiveRestore, FlaskConical, Lock, Paperclip, Pencil, Plus } from 'lucide-react'

import type { ProgramView } from '@/lib/mission/selectors'
import type { MissionDoc } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useCommand, useMission } from '@/hooks/use-mission'
import { isConfirmatory, verdictBasis } from '@/lib/mission/governance'
import { programView } from '@/lib/mission/selectors'
import { cn } from '@/lib/utils'
import { ExecutionClassBadge, Tag, VerdictBadge } from './badges'
import { ExperimentDialog } from './experiment-dialog'
import { formatInstant } from './format'
import { HypothesisDialog } from './hypothesis-dialog'
import { ProgramDialog } from './program-dialog'
import { StoreProblem } from './store-problem'
import { EmptyNote, ErrorNote, LoadingNote, PageTitle, SubHeading } from './ui'

export function ResearchView() {
  const { doc, error } = useMission()
  const [creating, setCreating] = useState(false)
  const [showArchived, setShowArchived] = useState(false)

  if (error) return <StoreProblem error={error} />
  if (!doc) return <LoadingNote />

  const active = doc.programs.filter((program) => program.archivedAt === null)
  const archived = doc.programs.filter((program) => program.archivedAt !== null)

  return (
    <div className="flex flex-col gap-10">
      <PageTitle
        as="h2"
        title="Research drafts in this browser"
        lead="Programs, their hypotheses and the experiments run for them. A verdict needs an experiment with evidence behind it, and only runs made after a hypothesis is pre-registered count as confirmatory."
        action={
          <Button type="button" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            New program
          </Button>
        }
      />

      {active.length === 0 ? (
        <EmptyNote>
          No research programs yet. A program groups the hypotheses and experiments for one question, and can be tied to
          a project.
        </EmptyNote>
      ) : (
        <div className="flex flex-col gap-6">
          {active.map((program) => (
            <ProgramCard key={program.id} doc={doc} view={programView(doc, program)} />
          ))}
        </div>
      )}

      {archived.length > 0 ? (
        <div className="flex flex-col gap-4">
          <button
            type="button"
            aria-expanded={showArchived}
            onClick={() => setShowArchived((shown) => !shown)}
            className="w-fit text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {showArchived ? 'Hide' : 'Show'} archived ({archived.length})
          </button>
          {showArchived
            ? archived.map((program) => <ProgramCard key={program.id} doc={doc} view={programView(doc, program)} />)
            : null}
        </div>
      ) : null}

      {creating ? <ProgramDialog doc={doc} onClose={() => setCreating(false)} /> : null}
    </div>
  )
}

type Open =
  | { kind: 'program' }
  | { kind: 'hypothesis'; id?: string }
  | { kind: 'experiment'; id?: string }
  | null

const rowButton =
  'min-w-0 flex-1 rounded-sm text-left text-sm leading-snug text-foreground text-pretty underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none'

function ProgramCard({ doc, view }: { doc: MissionDoc; view: ProgramView }) {
  const { program, project, hypotheses, experiments } = view
  const { run, error, pending } = useCommand()
  const [open, setOpen] = useState<Open>(null)
  const archived = program.archivedAt !== null
  const close = () => setOpen(null)

  return (
    <article
      id={`program-${program.id}`}
      aria-labelledby={`program-title-${program.id}`}
      className={cn('flex scroll-mt-6 flex-col gap-5 rounded-lg border border-border bg-card p-5', archived && 'opacity-80')}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h2 id={`program-title-${program.id}`} className="flex items-center gap-2 text-base font-semibold text-foreground">
            <FlaskConical className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="text-pretty">{program.title}</span>
          </h2>
          {program.question ? (
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{program.question}</p>
          ) : null}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {project ? (
              <Link
                href={`/projects/${encodeURIComponent(project.id)}`}
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                Project: {project.name}
              </Link>
            ) : (
              <span>No project</span>
            )}
            {program.sourceRef ? <span>Proposed from: {program.sourceRef}</span> : null}
            {archived ? <span>Archived</span> : null}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          {archived ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => run({ type: 'program.restore', id: program.id })}
            >
              <ArchiveRestore aria-hidden="true" />
              Restore
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Edit program: ${program.title}`}
                onClick={() => setOpen({ kind: 'program' })}
              >
                <Pencil aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Archive program: ${program.title}`}
                disabled={pending}
                onClick={() => run({ type: 'program.archive', id: program.id })}
              >
                <Archive aria-hidden="true" />
              </Button>
            </>
          )}
        </div>
      </header>
      <ErrorNote message={error} />

      <section className="flex flex-col gap-3">
        <SubHeading
          action={
            archived ? null : (
              <Button type="button" variant="outline" size="xs" onClick={() => setOpen({ kind: 'hypothesis' })}>
                <Plus aria-hidden="true" />
                Add hypothesis
              </Button>
            )
          }
        >
          Hypotheses
        </SubHeading>
        {hypotheses.length === 0 ? (
          <p className="text-sm text-muted-foreground">None yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {hypotheses.map((hypothesis) => (
              <li key={hypothesis.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-start sm:gap-4">
                <button type="button" className={rowButton} onClick={() => setOpen({ kind: 'hypothesis', id: hypothesis.id })}>
                  {hypothesis.statement}
                </button>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {hypothesis.preRegisteredAt === null ? (
                    <Tag title="Its wording can still be changed">Not pre-registered</Tag>
                  ) : (
                    <Tag emphasis title={`Wording frozen ${formatInstant(hypothesis.preRegisteredAt)}`}>
                      <Lock className="size-3" aria-hidden="true" />
                      Pre-registered
                    </Tag>
                  )}
                  <VerdictBadge
                    verdict={hypothesis.verdict}
                    basis={hypothesis.verdict === 'open' ? undefined : verdictBasis(hypothesis, experiments)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SubHeading
          action={
            archived ? null : (
              <Button type="button" variant="outline" size="xs" onClick={() => setOpen({ kind: 'experiment' })}>
                <Plus aria-hidden="true" />
                Record experiment
              </Button>
            )
          }
        >
          Experiments
        </SubHeading>
        {experiments.length === 0 ? (
          <p className="text-sm text-muted-foreground">None recorded.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {experiments.map((experiment) => {
              const hypothesis = hypotheses.find((candidate) => candidate.id === experiment.hypothesisId)
              const withdrawn = experiment.withdrawnAt !== null
              return (
                <li key={experiment.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-start sm:gap-4">
                  <button
                    type="button"
                    className={cn(rowButton, withdrawn && 'text-muted-foreground line-through')}
                    onClick={() => setOpen({ kind: 'experiment', id: experiment.id })}
                  >
                    {experiment.title}
                  </button>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">{formatInstant(experiment.ranAt)}</span>
                    <ExecutionClassBadge executionClass={experiment.executionClass} />
                    {withdrawn ? (
                      <Tag>Withdrawn</Tag>
                    ) : hypothesis ? (
                      <Tag emphasis={isConfirmatory(experiment, hypothesis)}>
                        {isConfirmatory(experiment, hypothesis) ? 'Confirmatory' : 'Exploratory'}
                      </Tag>
                    ) : null}
                    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <Paperclip className="size-3" aria-hidden="true" />
                      <span className="sr-only">Evidence attached:</span>
                      {experiment.evidence.length}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {open?.kind === 'program' ? <ProgramDialog doc={doc} program={program} onClose={close} /> : null}
      {open?.kind === 'hypothesis' ? (
        <HypothesisDialog hypothesisId={open.id} programId={program.id} onClose={close} />
      ) : null}
      {open?.kind === 'experiment' ? (
        <ExperimentDialog experimentId={open.id} programId={program.id} onClose={close} />
      ) : null}
    </article>
  )
}
