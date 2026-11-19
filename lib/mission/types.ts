export const SCHEMA_VERSION = 1

export const TASK_STATUSES = ['todo', 'doing', 'done'] as const
export const EVIDENCE_KINDS = ['url', 'commit', 'sha256', 'file', 'receipt'] as const
export const VERDICTS = ['open', 'supported', 'null', 'refuted', 'artifact', 'not-evaluated'] as const
export const EXECUTION_CLASSES = ['measured', 'simulated', 'tested', 'observed', 'inferred', 'declared'] as const
export const ORIGINS = ['operator', 'import'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number]
export type Verdict = (typeof VERDICTS)[number]
export type ExecutionClass = (typeof EXECUTION_CLASSES)[number]
export type Origin = (typeof ORIGINS)[number]

export type GovernanceState = 'proposed' | 'approved' | 'unverified' | 'verified'

export interface Evidence {
  id: string
  kind: EvidenceKind
  ref: string
  addedAt: string
}

export interface Project {
  id: string
  name: string
  summary: string
  origin: Origin
  sourceRef: string | null
  createdAt: string
  archivedAt: string | null
}

export interface Milestone {
  id: string
  projectId: string
  title: string
  dueOn: string | null
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  milestoneId: string | null
  title: string
  doneWhen: string
  notes: string
  status: TaskStatus
  origin: Origin
  sourceRef: string | null
  approvedAt: string | null
  evidence: Evidence[]
  verifiedAt: string | null
  verificationNote: string | null
  createdAt: string
  updatedAt: string
}

export interface ResearchProgram {
  id: string
  projectId: string | null
  title: string
  question: string
  origin: Origin
  sourceRef: string | null
  createdAt: string
  archivedAt: string | null
}

export interface Hypothesis {
  id: string
  programId: string
  statement: string
  decisionRule: string
  preRegisteredAt: string | null
  verdict: Verdict
  verdictNote: string
  verdictAt: string | null
  origin: Origin
  sourceRef: string | null
  createdAt: string
}

export interface Experiment {
  id: string
  programId: string
  hypothesisId: string | null
  title: string
  ranAt: string
  executionClass: ExecutionClass
  summary: string
  evidence: Evidence[]
  withdrawnAt: string | null
  withdrawalReason: string | null
  createdAt: string
}

export interface ActivityEntry {
  seq: number
  at: string
  actor: Origin
  action: string
  subject_type: string
  subject_id: string
  subject_title: string
  project_id: string | null
  detail: string
  previous_chain_hash: string
  chain_hash: string
}

export interface Settings {
  ideBaseUrl: string
}

export interface MissionDoc {
  schema: typeof SCHEMA_VERSION
  projects: Project[]
  milestones: Milestone[]
  tasks: Task[]
  programs: ResearchProgram[]
  hypotheses: Hypothesis[]
  experiments: Experiment[]
  activity: ActivityEntry[]
  importedBundles: string[]
  settings: Settings
}
