import type { Evidence, Experiment, Hypothesis, MissionDoc, Task } from './types.ts'
import { EVIDENCE_KINDS, EXECUTION_CLASSES, ORIGINS, SCHEMA_VERSION, TASK_STATUSES, VERDICTS } from './types.ts'
import { normalizeEvidenceRef } from './evidence.ts'
import { admissibleEvidence, hasSupportingExperiment, VERDICTS_NEEDING_EVIDENCE } from './governance.ts'
import { DEFAULT_IDE_BASE_URL, parseIdeBaseUrl } from './ide.ts'

export class DocError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DocError'
  }
}

export function emptyDoc(): MissionDoc {
  return {
    schema: SCHEMA_VERSION,
    projects: [],
    milestones: [],
    tasks: [],
    programs: [],
    hypotheses: [],
    experiments: [],
    activity: [],
    importedBundles: [],
    settings: { ideBaseUrl: DEFAULT_IDE_BASE_URL },
  }
}

type Check = (value: unknown) => boolean
type Shape = Record<string, Check>

const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
const DAY = /^\d{4}-\d{2}-\d{2}$/
const DIGEST = /^sha256:[0-9a-f]{64}$/

const string: Check = (value) => typeof value === 'string'
const filled: Check = (value) => typeof value === 'string' && value !== ''
const instant: Check = (value) => typeof value === 'string' && INSTANT.test(value) && !Number.isNaN(Date.parse(value))
const dayOnly: Check = (value) => typeof value === 'string' && DAY.test(value)
const digest: Check = (value) => typeof value === 'string' && DIGEST.test(value)
const positiveInteger: Check = (value) => typeof value === 'number' && Number.isSafeInteger(value) && value > 0
const nullable = (check: Check): Check => (value) => value === null || check(value)
const oneOf = (options: readonly string[]): Check => (value) => typeof value === 'string' && options.includes(value)
const listOf = (check: Check): Check => (value) => Array.isArray(value) && value.every(check)

function matches(value: unknown, shape: Shape): string | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return 'is not a record'
  const record = value as Record<string, unknown>
  for (const key of Object.keys(shape)) {
    if (!Object.hasOwn(record, key)) return `is missing "${key}"`
  }
  for (const key of Object.keys(record)) {
    if (!Object.hasOwn(shape, key)) return `has an unexpected field "${key}"`
    if (!shape[key](record[key])) return `has an invalid "${key}"`
  }
  return null
}

const evidenceShape: Shape = { id: filled, kind: oneOf(EVIDENCE_KINDS), ref: filled, addedAt: instant }

const evidenceList: Check = (value) =>
  Array.isArray(value) &&
  value.every((item) => {
    if (matches(item, evidenceShape) !== null) return false
    const evidence = item as Evidence
    return normalizeEvidenceRef(evidence.kind, evidence.ref).ok
  })

const shapes: Record<string, Shape> = {
  projects: {
    id: filled,
    name: filled,
    summary: string,
    origin: oneOf(ORIGINS),
    sourceRef: nullable(string),
    createdAt: instant,
    archivedAt: nullable(instant),
  },
  milestones: { id: filled, projectId: filled, title: filled, dueOn: nullable(dayOnly), createdAt: instant },
  tasks: {
    id: filled,
    projectId: filled,
    milestoneId: nullable(filled),
    title: filled,
    doneWhen: string,
    notes: string,
    status: oneOf(TASK_STATUSES),
    origin: oneOf(ORIGINS),
    sourceRef: nullable(string),
    approvedAt: nullable(instant),
    evidence: evidenceList,
    verifiedAt: nullable(instant),
    verificationNote: nullable(filled),
    createdAt: instant,
    updatedAt: instant,
  },
  programs: {
    id: filled,
    projectId: nullable(filled),
    title: filled,
    question: string,
    origin: oneOf(ORIGINS),
    sourceRef: nullable(string),
    createdAt: instant,
    archivedAt: nullable(instant),
  },
  hypotheses: {
    id: filled,
    programId: filled,
    statement: filled,
    decisionRule: string,
    preRegisteredAt: nullable(instant),
    verdict: oneOf(VERDICTS),
    verdictNote: string,
    verdictAt: nullable(instant),
    origin: oneOf(ORIGINS),
    sourceRef: nullable(string),
    createdAt: instant,
  },
  experiments: {
    id: filled,
    programId: filled,
    hypothesisId: nullable(filled),
    title: filled,
    ranAt: instant,
    executionClass: oneOf(EXECUTION_CLASSES),
    summary: filled,
    evidence: evidenceList,
    withdrawnAt: nullable(instant),
    withdrawalReason: nullable(filled),
    createdAt: instant,
  },
  activity: {
    seq: positiveInteger,
    at: instant,
    actor: oneOf(ORIGINS),
    action: filled,
    subject_type: filled,
    subject_id: filled,
    subject_title: string,
    project_id: nullable(filled),
    detail: string,
    previous_chain_hash: digest,
    chain_hash: digest,
  },
}

const docShape: Shape = {
  schema: (value) => value === SCHEMA_VERSION,
  projects: Array.isArray,
  milestones: Array.isArray,
  tasks: Array.isArray,
  programs: Array.isArray,
  hypotheses: Array.isArray,
  experiments: Array.isArray,
  activity: Array.isArray,
  importedBundles: listOf(filled),
  settings: (value) => matches(value, { ideBaseUrl: string }) === null,
}

function ids(items: readonly { id: string }[], what: string): Set<string> {
  const seen = new Set<string>()
  for (const item of items) {
    if (seen.has(item.id)) throw new DocError(`Two ${what} share the id ${item.id}.`)
    seen.add(item.id)
  }
  return seen
}

function checkTask(task: Task): string | null {
  if (task.approvedAt === null && (task.status !== 'todo' || task.verifiedAt !== null)) {
    return 'has moved or been verified without approval'
  }
  if (task.verifiedAt !== null) {
    if (task.status !== 'done') return 'is verified but not done'
    if (task.verificationNote === null) return 'is verified without a note of what was checked'
    if (admissibleEvidence(task.evidence).length === 0) return 'is verified without admissible evidence'
  } else if (task.verificationNote !== null) {
    return 'has a verification note but is not verified'
  }
  return null
}

function checkHypothesis(hypothesis: Hypothesis, experiments: readonly Experiment[]): string | null {
  if ((hypothesis.verdict === 'open') !== (hypothesis.verdictAt === null)) return 'has a mismatched verdict date'
  if (VERDICTS_NEEDING_EVIDENCE.includes(hypothesis.verdict) && !hasSupportingExperiment(hypothesis.id, experiments)) {
    return 'has a verdict with no experiment and evidence behind it'
  }
  return null
}

/**
 * Checks stored or restored records before anything uses them, and refuses the whole
 * document when a record breaks a rule: a wrong shape, a dangling link, or a governance
 * state the rules could not have produced.
 */
export function validateDoc(value: unknown): MissionDoc {
  const problem = matches(value, docShape)
  if (problem) throw new DocError(`The stored document ${problem}.`)
  const doc = value as MissionDoc

  for (const [collection, shape] of Object.entries(shapes)) {
    const items = (doc as unknown as Record<string, unknown[]>)[collection]
    items.forEach((item, index) => {
      const issue = matches(item, shape)
      if (issue) throw new DocError(`Entry ${index + 1} of ${collection} ${issue}.`)
    })
  }

  if (!parseIdeBaseUrl(doc.settings.ideBaseUrl).ok) throw new DocError('The IDE address is not a valid address.')

  const projects = ids(doc.projects, 'projects')
  const milestones = new Map(doc.milestones.map((milestone) => [milestone.id, milestone.projectId]))
  ids(doc.milestones, 'milestones')
  ids(doc.tasks, 'tasks')
  const programs = ids(doc.programs, 'research programs')
  const hypotheses = new Map(doc.hypotheses.map((hypothesis) => [hypothesis.id, hypothesis.programId]))
  ids(doc.hypotheses, 'hypotheses')
  ids(doc.experiments, 'experiments')

  for (const milestone of doc.milestones) {
    if (!projects.has(milestone.projectId)) throw new DocError(`Milestone "${milestone.title}" has no project.`)
  }
  for (const task of doc.tasks) {
    if (!projects.has(task.projectId)) throw new DocError(`Task "${task.title}" has no project.`)
    if (task.milestoneId !== null && milestones.get(task.milestoneId) !== task.projectId) {
      throw new DocError(`Task "${task.title}" points at a milestone outside its project.`)
    }
    const issue = checkTask(task)
    if (issue) throw new DocError(`Task "${task.title}" ${issue}.`)
  }
  for (const program of doc.programs) {
    if (program.projectId !== null && !projects.has(program.projectId)) {
      throw new DocError(`Research program "${program.title}" points at a missing project.`)
    }
  }
  for (const hypothesis of doc.hypotheses) {
    if (!programs.has(hypothesis.programId)) throw new DocError('A hypothesis has no research program.')
    const issue = checkHypothesis(hypothesis, doc.experiments)
    if (issue) throw new DocError(`Hypothesis "${hypothesis.statement.slice(0, 60)}" ${issue}.`)
  }
  for (const experiment of doc.experiments) {
    if (!programs.has(experiment.programId)) throw new DocError(`Experiment "${experiment.title}" has no research program.`)
    if (experiment.hypothesisId !== null && hypotheses.get(experiment.hypothesisId) !== experiment.programId) {
      throw new DocError(`Experiment "${experiment.title}" points at a hypothesis outside its program.`)
    }
    if ((experiment.withdrawnAt === null) !== (experiment.withdrawalReason === null)) {
      throw new DocError(`Experiment "${experiment.title}" has a mismatched withdrawal.`)
    }
  }
  doc.activity.forEach((entry, index) => {
    if (entry.seq !== index + 1) throw new DocError(`Activity entry ${index + 1} is numbered ${entry.seq}.`)
  })

  return doc
}
