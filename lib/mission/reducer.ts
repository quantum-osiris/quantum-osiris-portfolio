import type {
  Evidence,
  EvidenceKind,
  ExecutionClass,
  Experiment,
  Hypothesis,
  Milestone,
  MissionDoc,
  Project,
  ResearchProgram,
  Task,
  TaskStatus,
  Verdict,
} from './types.ts'
import type { Guard } from './governance.ts'
import { EXECUTION_CLASSES, TASK_STATUSES, VERDICTS } from './types.ts'
import { normalizeEvidenceRef, untrustedSourceFor } from './evidence.ts'
import {
  canApprove,
  canEditCriteria,
  canEditHypothesis,
  canMove,
  canPreRegister,
  canRemoveEvidence,
  canSetVerdict,
  canVerify,
  canWithdrawVerification,
  governanceState,
  hasSupportingExperiment,
  isConfirmatory,
  verdictBasis,
  VERDICTS_NEEDING_EVIDENCE,
} from './governance.ts'
import { parseIdeBaseUrl } from './ide.ts'
import { EVIDENCE_KIND_LABEL, EXECUTION_CLASS_LABEL, GOVERNANCE_LABEL, STATUS_LABEL, VERDICT_LABEL } from './labels.ts'
import { bundleCounts, PROPOSAL_BUNDLES } from './proposals.ts'

export class CommandError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'CommandError'
    this.code = code
  }
}

export type Command =
  | { type: 'project.create'; name: string; summary: string }
  | { type: 'project.update'; id: string; name: string; summary: string }
  | { type: 'project.archive'; id: string }
  | { type: 'project.restore'; id: string }
  | { type: 'milestone.create'; projectId: string; title: string; dueOn: string | null }
  | { type: 'milestone.update'; id: string; title: string; dueOn: string | null }
  | { type: 'milestone.remove'; id: string }
  | {
      type: 'task.create'
      projectId: string
      milestoneId: string | null
      title: string
      doneWhen: string
      notes: string
      asProposal: boolean
    }
  | { type: 'task.update'; id: string; milestoneId: string | null; title: string; doneWhen: string; notes: string }
  | { type: 'task.approve'; id: string }
  | { type: 'task.move'; id: string; status: TaskStatus }
  | { type: 'task.addEvidence'; id: string; kind: EvidenceKind; ref: string }
  | { type: 'task.removeEvidence'; id: string; evidenceId: string }
  | { type: 'task.verify'; id: string; note: string }
  | { type: 'task.withdrawVerification'; id: string; reason: string }
  | { type: 'task.remove'; id: string }
  | { type: 'program.create'; projectId: string | null; title: string; question: string }
  | { type: 'program.update'; id: string; projectId: string | null; title: string; question: string }
  | { type: 'program.archive'; id: string }
  | { type: 'program.restore'; id: string }
  | { type: 'hypothesis.create'; programId: string; statement: string; decisionRule: string }
  | { type: 'hypothesis.update'; id: string; statement: string; decisionRule: string }
  | { type: 'hypothesis.preregister'; id: string }
  | { type: 'hypothesis.setVerdict'; id: string; verdict: Verdict; note: string }
  | {
      type: 'experiment.create'
      programId: string
      hypothesisId: string | null
      title: string
      ranAt: string
      executionClass: ExecutionClass
      summary: string
      evidence: { kind: EvidenceKind; ref: string }[]
    }
  | { type: 'experiment.addEvidence'; id: string; kind: EvidenceKind; ref: string }
  | { type: 'experiment.withdraw'; id: string; reason: string }
  | { type: 'settings.update'; ideBaseUrl: string }
  | { type: 'proposals.import'; bundleId: string }

export interface CommandContext {
  now: string
  newId: () => string
}

export interface ActivityDraft {
  actor: 'operator'
  action: string
  subject_type: string
  subject_id: string
  subject_title: string
  project_id: string | null
  detail: string
}

export interface CommandResult {
  doc: MissionDoc
  events: ActivityDraft[]
}

const LIMIT = { title: 200, criterion: 1000, statement: 1000, rule: 2000, note: 2000, text: 4000 }
const DAY = /^\d{4}-\d{2}-\d{2}$/
const FUTURE_TOLERANCE_MS = 5 * 60 * 1000

function text(value: unknown, label: string, max: number, required = false): string {
  if (typeof value !== 'string') throw new CommandError('INVALID', `${label} must be text.`)
  const trimmed = value.trim()
  if (required && trimmed === '') throw new CommandError('INVALID', `${label} is required.`)
  if (trimmed.length > max) throw new CommandError('INVALID', `${label} is limited to ${max} characters.`)
  return trimmed
}

function day(value: unknown, label: string): string | null {
  if (value === null || value === '') return null
  if (typeof value !== 'string' || !DAY.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new CommandError('INVALID', `${label} must be a date.`)
  }
  return value
}

function pastInstant(value: unknown, label: string, now: string): string {
  const time = typeof value === 'string' ? Date.parse(value) : Number.NaN
  if (Number.isNaN(time)) throw new CommandError('INVALID', `${label} must be a date and time.`)
  if (time > Date.parse(now) + FUTURE_TOLERANCE_MS) {
    throw new CommandError('INVALID', `${label} cannot be in the future.`)
  }
  return new Date(time).toISOString()
}

function count(amount: number, singular: string, plural = `${singular}s`): string {
  return `${amount} ${amount === 1 ? singular : plural}`
}

function find<T extends { id: string }>(items: readonly T[], id: string, what: string): T {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new CommandError('NOT_FOUND', `That ${what} is no longer here.`)
  return item
}

function swap<T extends { id: string }>(items: readonly T[], next: T): T[] {
  return items.map((item) => (item.id === next.id ? next : item))
}

function check(guard: Guard): void {
  if (!guard.ok) throw new CommandError(guard.code, guard.reason)
}

function activeProject(doc: MissionDoc, id: string): Project {
  const project = find(doc.projects, id, 'project')
  if (project.archivedAt !== null) {
    throw new CommandError('ARCHIVED', 'This project is archived. Restore it to make changes.')
  }
  return project
}

function activeProgram(doc: MissionDoc, id: string): ResearchProgram {
  const program = find(doc.programs, id, 'research program')
  if (program.archivedAt !== null) {
    throw new CommandError('ARCHIVED', 'This research program is archived. Restore it to make changes.')
  }
  return program
}

function milestoneIn(doc: MissionDoc, projectId: string, milestoneId: string | null): string | null {
  if (milestoneId === null || milestoneId === '') return null
  const milestone = find(doc.milestones, milestoneId, 'milestone')
  if (milestone.projectId !== projectId) {
    throw new CommandError('INVALID', 'That milestone belongs to another project.')
  }
  return milestone.id
}

function linkedProject(doc: MissionDoc, projectId: string | null): string | null {
  if (projectId === null || projectId === '') return null
  return activeProject(doc, projectId).id
}

function newEvidence(kind: EvidenceKind, raw: string, existing: readonly Evidence[], ctx: CommandContext): Evidence {
  const normalized = normalizeEvidenceRef(kind, raw)
  if (!normalized.ok) throw new CommandError('INVALID', normalized.reason)
  const untrusted = untrustedSourceFor(normalized.ref)
  if (untrusted) throw new CommandError('UNTRUSTED_SOURCE', untrusted.reason)
  if (existing.some((item) => item.kind === kind && item.ref === normalized.ref)) {
    throw new CommandError('DUPLICATE', 'That reference is already attached.')
  }
  return { id: ctx.newId(), kind, ref: normalized.ref, addedAt: ctx.now }
}

function changed(fields: [label: string, before: unknown, after: unknown][]): string {
  const labels = fields.filter(([, before, after]) => before !== after).map(([label]) => label)
  if (labels.length === 0) throw new CommandError('NO_CHANGE', 'Nothing was changed.')
  return `Changed: ${labels.join(', ')}.`
}

function event(
  action: string,
  subject: { type: string; id: string; title: string; projectId: string | null },
  detail = '',
): ActivityDraft {
  return {
    actor: 'operator',
    action,
    subject_type: subject.type,
    subject_id: subject.id,
    subject_title: subject.title.slice(0, LIMIT.title),
    project_id: subject.projectId,
    detail,
  }
}

const about = {
  project: (project: Project) => ({ type: 'project', id: project.id, title: project.name, projectId: project.id }),
  milestone: (milestone: Milestone) => ({
    type: 'milestone',
    id: milestone.id,
    title: milestone.title,
    projectId: milestone.projectId,
  }),
  task: (task: Task) => ({ type: 'task', id: task.id, title: task.title, projectId: task.projectId }),
  program: (program: ResearchProgram) => ({
    type: 'program',
    id: program.id,
    title: program.title,
    projectId: program.projectId,
  }),
  hypothesis: (hypothesis: Hypothesis, program: ResearchProgram) => ({
    type: 'hypothesis',
    id: hypothesis.id,
    title: hypothesis.statement,
    projectId: program.projectId,
  }),
  experiment: (experiment: Experiment, program: ResearchProgram) => ({
    type: 'experiment',
    id: experiment.id,
    title: experiment.title,
    projectId: program.projectId,
  }),
}

/**
 * The only way records change. Pure: it returns a new document and the activity it
 * produced, and throws a CommandError with a reason the operator can read when a rule
 * forbids the change.
 */
export function applyCommand(doc: MissionDoc, command: Command, ctx: CommandContext): CommandResult {
  switch (command.type) {
    case 'project.create': {
      const project: Project = {
        id: ctx.newId(),
        name: text(command.name, 'Name', LIMIT.title, true),
        summary: text(command.summary, 'Summary', LIMIT.text),
        origin: 'operator',
        sourceRef: null,
        createdAt: ctx.now,
        archivedAt: null,
      }
      return { doc: { ...doc, projects: [...doc.projects, project] }, events: [event('project.created', about.project(project))] }
    }

    case 'project.update': {
      const before = activeProject(doc, command.id)
      const project: Project = {
        ...before,
        name: text(command.name, 'Name', LIMIT.title, true),
        summary: text(command.summary, 'Summary', LIMIT.text),
      }
      const detail = changed([
        ['name', before.name, project.name],
        ['summary', before.summary, project.summary],
      ])
      return { doc: { ...doc, projects: swap(doc.projects, project) }, events: [event('project.updated', about.project(project), detail)] }
    }

    case 'project.archive': {
      const project = { ...activeProject(doc, command.id), archivedAt: ctx.now }
      return { doc: { ...doc, projects: swap(doc.projects, project) }, events: [event('project.archived', about.project(project))] }
    }

    case 'project.restore': {
      const before = find(doc.projects, command.id, 'project')
      if (before.archivedAt === null) throw new CommandError('NO_CHANGE', 'This project is not archived.')
      const project = { ...before, archivedAt: null }
      return { doc: { ...doc, projects: swap(doc.projects, project) }, events: [event('project.restored', about.project(project))] }
    }

    case 'milestone.create': {
      const project = activeProject(doc, command.projectId)
      const milestone: Milestone = {
        id: ctx.newId(),
        projectId: project.id,
        title: text(command.title, 'Title', LIMIT.title, true),
        dueOn: day(command.dueOn, 'Due date'),
        createdAt: ctx.now,
      }
      return {
        doc: { ...doc, milestones: [...doc.milestones, milestone] },
        events: [event('milestone.created', about.milestone(milestone), milestone.dueOn ? `Due ${milestone.dueOn}.` : '')],
      }
    }

    case 'milestone.update': {
      const before = find(doc.milestones, command.id, 'milestone')
      activeProject(doc, before.projectId)
      const milestone: Milestone = {
        ...before,
        title: text(command.title, 'Title', LIMIT.title, true),
        dueOn: day(command.dueOn, 'Due date'),
      }
      const detail = changed([
        ['title', before.title, milestone.title],
        ['due date', before.dueOn, milestone.dueOn],
      ])
      return {
        doc: { ...doc, milestones: swap(doc.milestones, milestone) },
        events: [event('milestone.updated', about.milestone(milestone), detail)],
      }
    }

    case 'milestone.remove': {
      const milestone = find(doc.milestones, command.id, 'milestone')
      activeProject(doc, milestone.projectId)
      const unlinked = doc.tasks.filter((task) => task.milestoneId === milestone.id).length
      return {
        doc: {
          ...doc,
          milestones: doc.milestones.filter((item) => item.id !== milestone.id),
          tasks: doc.tasks.map((task) => (task.milestoneId === milestone.id ? { ...task, milestoneId: null } : task)),
        },
        events: [
          event(
            'milestone.removed',
            about.milestone(milestone),
            unlinked > 0 ? `${count(unlinked, 'task')} stayed in the project.` : '',
          ),
        ],
      }
    }

    case 'task.create': {
      const project = activeProject(doc, command.projectId)
      const task: Task = {
        id: ctx.newId(),
        projectId: project.id,
        milestoneId: milestoneIn(doc, project.id, command.milestoneId),
        title: text(command.title, 'Title', LIMIT.title, true),
        doneWhen: text(command.doneWhen, 'Done when', LIMIT.criterion),
        notes: text(command.notes, 'Notes', LIMIT.text),
        status: 'todo',
        origin: 'operator',
        sourceRef: null,
        approvedAt: command.asProposal === true ? null : ctx.now,
        evidence: [],
        verifiedAt: null,
        verificationNote: null,
        createdAt: ctx.now,
        updatedAt: ctx.now,
      }
      const detail = task.approvedAt === null ? 'Recorded as a proposal.' : 'Approved on creation.'
      return { doc: { ...doc, tasks: [...doc.tasks, task] }, events: [event('task.created', about.task(task), detail)] }
    }

    case 'task.update': {
      const before = find(doc.tasks, command.id, 'task')
      activeProject(doc, before.projectId)
      const task: Task = {
        ...before,
        milestoneId: milestoneIn(doc, before.projectId, command.milestoneId),
        title: text(command.title, 'Title', LIMIT.title, true),
        doneWhen: text(command.doneWhen, 'Done when', LIMIT.criterion),
        notes: text(command.notes, 'Notes', LIMIT.text),
        updatedAt: ctx.now,
      }
      if (before.title !== task.title || before.doneWhen !== task.doneWhen) check(canEditCriteria(before))
      const detail = changed([
        ['title', before.title, task.title],
        ['done when', before.doneWhen, task.doneWhen],
        ['notes', before.notes, task.notes],
        ['milestone', before.milestoneId, task.milestoneId],
      ])
      return { doc: { ...doc, tasks: swap(doc.tasks, task) }, events: [event('task.updated', about.task(task), detail)] }
    }

    case 'task.approve': {
      const before = find(doc.tasks, command.id, 'task')
      activeProject(doc, before.projectId)
      check(canApprove(before))
      const task: Task = { ...before, approvedAt: ctx.now, updatedAt: ctx.now }
      return { doc: { ...doc, tasks: swap(doc.tasks, task) }, events: [event('task.approved', about.task(task))] }
    }

    case 'task.move': {
      const before = find(doc.tasks, command.id, 'task')
      activeProject(doc, before.projectId)
      if (!TASK_STATUSES.includes(command.status)) throw new CommandError('INVALID', 'That is not a board column.')
      check(canMove(before, command.status))
      const task: Task = { ...before, status: command.status, updatedAt: ctx.now }
      const detail = `From ${STATUS_LABEL[before.status]} to ${STATUS_LABEL[task.status]}.`
      return { doc: { ...doc, tasks: swap(doc.tasks, task) }, events: [event('task.moved', about.task(task), detail)] }
    }

    case 'task.addEvidence': {
      const before = find(doc.tasks, command.id, 'task')
      activeProject(doc, before.projectId)
      const evidence = newEvidence(command.kind, command.ref, before.evidence, ctx)
      const task: Task = { ...before, evidence: [...before.evidence, evidence], updatedAt: ctx.now }
      return {
        doc: { ...doc, tasks: swap(doc.tasks, task) },
        events: [event('task.evidence_added', about.task(task), `${EVIDENCE_KIND_LABEL[evidence.kind]}: ${evidence.ref}`)],
      }
    }

    case 'task.removeEvidence': {
      const before = find(doc.tasks, command.id, 'task')
      activeProject(doc, before.projectId)
      check(canRemoveEvidence(before, command.evidenceId))
      const removed = find(before.evidence, command.evidenceId, 'evidence')
      const task: Task = {
        ...before,
        evidence: before.evidence.filter((item) => item.id !== removed.id),
        updatedAt: ctx.now,
      }
      return {
        doc: { ...doc, tasks: swap(doc.tasks, task) },
        events: [event('task.evidence_removed', about.task(task), `${EVIDENCE_KIND_LABEL[removed.kind]}: ${removed.ref}`)],
      }
    }

    case 'task.verify': {
      const before = find(doc.tasks, command.id, 'task')
      activeProject(doc, before.projectId)
      check(canVerify(before))
      const note = text(command.note, 'What you checked', LIMIT.note, true)
      const task: Task = { ...before, verifiedAt: ctx.now, verificationNote: note, updatedAt: ctx.now }
      return { doc: { ...doc, tasks: swap(doc.tasks, task) }, events: [event('task.verified', about.task(task), note)] }
    }

    case 'task.withdrawVerification': {
      const before = find(doc.tasks, command.id, 'task')
      activeProject(doc, before.projectId)
      check(canWithdrawVerification(before))
      const reason = text(command.reason, 'Reason', LIMIT.note, true)
      const task: Task = { ...before, verifiedAt: null, verificationNote: null, updatedAt: ctx.now }
      return {
        doc: { ...doc, tasks: swap(doc.tasks, task) },
        events: [event('task.verification_withdrawn', about.task(task), reason)],
      }
    }

    case 'task.remove': {
      const task = find(doc.tasks, command.id, 'task')
      activeProject(doc, task.projectId)
      return {
        doc: { ...doc, tasks: doc.tasks.filter((item) => item.id !== task.id) },
        events: [event('task.removed', about.task(task), `It was ${GOVERNANCE_LABEL[governanceState(task)].toLowerCase()}.`)],
      }
    }

    case 'program.create': {
      const program: ResearchProgram = {
        id: ctx.newId(),
        projectId: linkedProject(doc, command.projectId),
        title: text(command.title, 'Title', LIMIT.title, true),
        question: text(command.question, 'Question', LIMIT.text),
        origin: 'operator',
        sourceRef: null,
        createdAt: ctx.now,
        archivedAt: null,
      }
      return { doc: { ...doc, programs: [...doc.programs, program] }, events: [event('program.created', about.program(program))] }
    }

    case 'program.update': {
      const before = activeProgram(doc, command.id)
      const program: ResearchProgram = {
        ...before,
        projectId: command.projectId === before.projectId ? before.projectId : linkedProject(doc, command.projectId),
        title: text(command.title, 'Title', LIMIT.title, true),
        question: text(command.question, 'Question', LIMIT.text),
      }
      const detail = changed([
        ['title', before.title, program.title],
        ['question', before.question, program.question],
        ['project', before.projectId, program.projectId],
      ])
      return { doc: { ...doc, programs: swap(doc.programs, program) }, events: [event('program.updated', about.program(program), detail)] }
    }

    case 'program.archive': {
      const program = { ...activeProgram(doc, command.id), archivedAt: ctx.now }
      return { doc: { ...doc, programs: swap(doc.programs, program) }, events: [event('program.archived', about.program(program))] }
    }

    case 'program.restore': {
      const before = find(doc.programs, command.id, 'research program')
      if (before.archivedAt === null) throw new CommandError('NO_CHANGE', 'This research program is not archived.')
      const program = { ...before, archivedAt: null }
      return { doc: { ...doc, programs: swap(doc.programs, program) }, events: [event('program.restored', about.program(program))] }
    }

    case 'hypothesis.create': {
      const program = activeProgram(doc, command.programId)
      const hypothesis: Hypothesis = {
        id: ctx.newId(),
        programId: program.id,
        statement: text(command.statement, 'Statement', LIMIT.statement, true),
        decisionRule: text(command.decisionRule, 'Decision rule', LIMIT.rule),
        preRegisteredAt: null,
        verdict: 'open',
        verdictNote: '',
        verdictAt: null,
        origin: 'operator',
        sourceRef: null,
        createdAt: ctx.now,
      }
      return {
        doc: { ...doc, hypotheses: [...doc.hypotheses, hypothesis] },
        events: [event('hypothesis.created', about.hypothesis(hypothesis, program))],
      }
    }

    case 'hypothesis.update': {
      const before = find(doc.hypotheses, command.id, 'hypothesis')
      const program = activeProgram(doc, before.programId)
      check(canEditHypothesis(before))
      const hypothesis: Hypothesis = {
        ...before,
        statement: text(command.statement, 'Statement', LIMIT.statement, true),
        decisionRule: text(command.decisionRule, 'Decision rule', LIMIT.rule),
      }
      const detail = changed([
        ['statement', before.statement, hypothesis.statement],
        ['decision rule', before.decisionRule, hypothesis.decisionRule],
      ])
      return {
        doc: { ...doc, hypotheses: swap(doc.hypotheses, hypothesis) },
        events: [event('hypothesis.updated', about.hypothesis(hypothesis, program), detail)],
      }
    }

    case 'hypothesis.preregister': {
      const before = find(doc.hypotheses, command.id, 'hypothesis')
      const program = activeProgram(doc, before.programId)
      check(canPreRegister(before))
      const hypothesis: Hypothesis = { ...before, preRegisteredAt: ctx.now }
      const detail = `Statement: ${hypothesis.statement}\nDecision rule: ${hypothesis.decisionRule}`
      return {
        doc: { ...doc, hypotheses: swap(doc.hypotheses, hypothesis) },
        events: [event('hypothesis.preregistered', about.hypothesis(hypothesis, program), detail)],
      }
    }

    case 'hypothesis.setVerdict': {
      const before = find(doc.hypotheses, command.id, 'hypothesis')
      const program = activeProgram(doc, before.programId)
      if (!VERDICTS.includes(command.verdict)) throw new CommandError('INVALID', 'That is not a verdict.')
      check(canSetVerdict(before, command.verdict, doc.experiments))
      const cleared = command.verdict === 'open'
      const note = text(command.note, 'What the verdict rests on', LIMIT.note, !cleared)
      const hypothesis: Hypothesis = {
        ...before,
        verdict: command.verdict,
        verdictNote: cleared ? '' : note,
        verdictAt: cleared ? null : ctx.now,
      }
      const basis = verdictBasis(hypothesis, doc.experiments)
      const qualifier = VERDICTS_NEEDING_EVIDENCE.includes(hypothesis.verdict) ? ` (${basis})` : ''
      const detail = `${VERDICT_LABEL[hypothesis.verdict]}${qualifier}.${cleared ? '' : ` ${note}`}`
      return {
        doc: { ...doc, hypotheses: swap(doc.hypotheses, hypothesis) },
        events: [event('hypothesis.verdict_set', about.hypothesis(hypothesis, program), detail)],
      }
    }

    case 'experiment.create': {
      const program = activeProgram(doc, command.programId)
      const hypothesis =
        command.hypothesisId === null || command.hypothesisId === ''
          ? null
          : find(doc.hypotheses, command.hypothesisId, 'hypothesis')
      if (hypothesis && hypothesis.programId !== program.id) {
        throw new CommandError('INVALID', 'That hypothesis belongs to another research program.')
      }
      if (!EXECUTION_CLASSES.includes(command.executionClass)) {
        throw new CommandError('INVALID', 'Choose how the result was obtained.')
      }
      if (!Array.isArray(command.evidence)) throw new CommandError('INVALID', 'Evidence must be a list.')

      const evidence: Evidence[] = []
      for (const item of command.evidence) evidence.push(newEvidence(item.kind, item.ref, evidence, ctx))

      const experiment: Experiment = {
        id: ctx.newId(),
        programId: program.id,
        hypothesisId: hypothesis?.id ?? null,
        title: text(command.title, 'Title', LIMIT.title, true),
        ranAt: pastInstant(command.ranAt, 'Run time', ctx.now),
        executionClass: command.executionClass,
        summary: text(command.summary, 'What was run and what came out', LIMIT.text, true),
        evidence,
        withdrawnAt: null,
        withdrawalReason: null,
        createdAt: ctx.now,
      }
      const timing = !hypothesis
        ? ''
        : isConfirmatory(experiment, hypothesis)
          ? ' Run after the hypothesis was pre-registered.'
          : ' Exploratory: the hypothesis was not pre-registered before this run.'
      return {
        doc: { ...doc, experiments: [...doc.experiments, experiment] },
        events: [
          event(
            'experiment.recorded',
            about.experiment(experiment, program),
            `${EXECUTION_CLASS_LABEL[experiment.executionClass]} result, ${count(evidence.length, 'evidence reference')}.${timing}`,
          ),
        ],
      }
    }

    case 'experiment.addEvidence': {
      const before = find(doc.experiments, command.id, 'experiment')
      const program = activeProgram(doc, before.programId)
      if (before.withdrawnAt !== null) throw new CommandError('WITHDRAWN', 'This experiment record was withdrawn.')
      const evidence = newEvidence(command.kind, command.ref, before.evidence, ctx)
      const experiment: Experiment = { ...before, evidence: [...before.evidence, evidence] }
      return {
        doc: { ...doc, experiments: swap(doc.experiments, experiment) },
        events: [
          event(
            'experiment.evidence_added',
            about.experiment(experiment, program),
            `${EVIDENCE_KIND_LABEL[evidence.kind]}: ${evidence.ref}`,
          ),
        ],
      }
    }

    case 'experiment.withdraw': {
      const before = find(doc.experiments, command.id, 'experiment')
      const program = activeProgram(doc, before.programId)
      if (before.withdrawnAt !== null) throw new CommandError('NO_CHANGE', 'This experiment record is already withdrawn.')
      const reason = text(command.reason, 'Reason', LIMIT.note, true)
      const experiment: Experiment = { ...before, withdrawnAt: ctx.now, withdrawalReason: reason }
      const experiments = swap(doc.experiments, experiment)
      const events = [event('experiment.withdrawn', about.experiment(experiment, program), reason)]

      let hypotheses = doc.hypotheses
      const hypothesis = doc.hypotheses.find((item) => item.id === before.hypothesisId)
      if (
        hypothesis &&
        VERDICTS_NEEDING_EVIDENCE.includes(hypothesis.verdict) &&
        !hasSupportingExperiment(hypothesis.id, experiments)
      ) {
        const reset: Hypothesis = { ...hypothesis, verdict: 'open', verdictNote: '', verdictAt: null }
        hypotheses = swap(doc.hypotheses, reset)
        events.push(
          event(
            'hypothesis.verdict_reset',
            about.hypothesis(reset, program),
            `Was ${VERDICT_LABEL[hypothesis.verdict]}. The only experiment behind it was withdrawn.`,
          ),
        )
      }
      return { doc: { ...doc, experiments, hypotheses }, events }
    }

    case 'settings.update': {
      const parsed = parseIdeBaseUrl(command.ideBaseUrl)
      if (!parsed.ok) throw new CommandError('INVALID', parsed.reason)
      if (parsed.url === doc.settings.ideBaseUrl) throw new CommandError('NO_CHANGE', 'That is already the IDE address.')
      return {
        doc: { ...doc, settings: { ...doc.settings, ideBaseUrl: parsed.url } },
        events: [event('settings.updated', { type: 'settings', id: 'ide', title: 'IDE address', projectId: null }, parsed.url)],
      }
    }

    case 'proposals.import': {
      const bundle = PROPOSAL_BUNDLES.find((candidate) => candidate.id === command.bundleId)
      if (!bundle) throw new CommandError('NOT_FOUND', 'Those proposals are not available.')
      if (doc.importedBundles.includes(bundle.id)) {
        throw new CommandError('DUPLICATE', 'These proposals were already imported.')
      }

      const projects = [...doc.projects]
      const milestones = [...doc.milestones]
      const tasks = [...doc.tasks]
      const programs = [...doc.programs]
      const hypotheses = [...doc.hypotheses]
      const projectEvents: ActivityDraft[] = []

      for (const proposed of bundle.projects) {
        const projectId = ctx.newId()
        const project: Project = {
          id: projectId,
          name: proposed.name,
          summary: proposed.summary,
          origin: 'import',
          sourceRef: proposed.sourceRef,
          createdAt: ctx.now,
          archivedAt: null,
        }
        projects.push(project)
        projectEvents.push(
          event(
            'project.created',
            about.project(project),
            `Imported from: ${proposed.sourceRef}. ${count(proposed.tasks.length, 'task')}, all proposed.`,
          ),
        )

        const milestoneIds = new Map<string, string>()
        for (const milestone of proposed.milestones) {
          const id = ctx.newId()
          milestoneIds.set(milestone.key, id)
          milestones.push({ id, projectId, title: milestone.title, dueOn: null, createdAt: ctx.now })
        }

        for (const task of proposed.tasks) {
          tasks.push({
            id: ctx.newId(),
            projectId,
            milestoneId: task.milestoneKey === null ? null : (milestoneIds.get(task.milestoneKey) ?? null),
            title: task.title,
            doneWhen: task.doneWhen,
            notes: task.notes,
            status: 'todo',
            origin: 'import',
            sourceRef: task.sourceRef ?? proposed.sourceRef,
            approvedAt: null,
            evidence: [],
            verifiedAt: null,
            verificationNote: null,
            createdAt: ctx.now,
            updatedAt: ctx.now,
          })
        }

        for (const program of proposed.programs) {
          const programId = ctx.newId()
          programs.push({
            id: programId,
            projectId,
            title: program.title,
            question: program.question,
            origin: 'import',
            sourceRef: proposed.sourceRef,
            createdAt: ctx.now,
            archivedAt: null,
          })
          for (const hypothesis of program.hypotheses) {
            hypotheses.push({
              id: ctx.newId(),
              programId,
              statement: hypothesis.statement,
              decisionRule: hypothesis.decisionRule,
              preRegisteredAt: null,
              verdict: hypothesis.verdict,
              verdictNote: hypothesis.verdictNote,
              verdictAt: hypothesis.verdict === 'open' ? null : ctx.now,
              origin: 'import',
              sourceRef: proposed.sourceRef,
              createdAt: ctx.now,
            })
          }
        }
      }

      const counts = bundleCounts(bundle)
      const detail =
        `${count(counts.projects, 'project')}, ${count(counts.tasks, 'task')}, ` +
        `${count(counts.milestones, 'milestone')}, ${count(counts.programs, 'research program')} and ` +
        `${count(counts.hypotheses, 'hypothesis', 'hypotheses')}. Every task is a proposal until it is approved.`
      return {
        doc: {
          ...doc,
          projects,
          milestones,
          tasks,
          programs,
          hypotheses,
          importedBundles: [...doc.importedBundles, bundle.id],
        },
        events: [
          event('proposals.imported', { type: 'bundle', id: bundle.id, title: bundle.title, projectId: null }, detail),
          ...projectEvents,
        ],
      }
    }

    default: {
      const unknown: never = command
      throw new CommandError('INVALID', `Unknown command: ${JSON.stringify(unknown)}`)
    }
  }
}
