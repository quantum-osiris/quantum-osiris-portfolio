import type { EvidenceKind, ExecutionClass, GovernanceState, TaskStatus, Verdict } from './types.ts'

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To do',
  doing: 'In progress',
  done: 'Done',
}

export const GOVERNANCE_LABEL: Record<GovernanceState, string> = {
  proposed: 'Proposed',
  approved: 'Approved',
  unverified: 'Unverified',
  verified: 'Verified',
}

export const GOVERNANCE_MEANING: Record<GovernanceState, string> = {
  proposed: 'Waiting for your approval',
  approved: 'Approved by you, not finished',
  unverified: 'Reported done, evidence not checked',
  verified: 'Done, evidence checked by you',
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  open: 'Open',
  supported: 'Supported',
  null: 'Null',
  refuted: 'Refuted',
  artifact: 'Artifact',
  'not-evaluated': 'Not evaluated',
}

export const VERDICT_MEANING: Record<Verdict, string> = {
  open: 'No verdict yet',
  supported: 'The evidence supports it',
  null: 'No effect was shown',
  refuted: 'The evidence contradicts it',
  artifact: 'The result came from an analysis or instrument error',
  'not-evaluated': 'It cannot be assessed with what exists',
}

export const EXECUTION_CLASS_LABEL: Record<ExecutionClass, string> = {
  measured: 'Measured',
  simulated: 'Simulated',
  tested: 'Tested',
  observed: 'Observed',
  inferred: 'Inferred',
  declared: 'Declared',
}

export const EXECUTION_CLASS_MEANING: Record<ExecutionClass, string> = {
  measured: 'From a run on a real system or hardware',
  simulated: 'From a simulator',
  tested: 'From an automated test run',
  observed: 'Read from a file, log or repository',
  inferred: 'Reasoned from other evidence',
  declared: 'Stated, with no check behind it',
}

export const EVIDENCE_KIND_LABEL: Record<EvidenceKind, string> = {
  url: 'Link',
  commit: 'Commit',
  sha256: 'SHA-256',
  file: 'File or log',
  receipt: 'Receipt',
}

export const ACTION_LABEL: Record<string, string> = {
  'project.created': 'Project created',
  'project.updated': 'Project edited',
  'project.archived': 'Project archived',
  'project.restored': 'Project restored',
  'milestone.created': 'Milestone added',
  'milestone.updated': 'Milestone edited',
  'milestone.removed': 'Milestone removed',
  'task.created': 'Task added',
  'task.updated': 'Task edited',
  'task.approved': 'Task approved',
  'task.moved': 'Task moved',
  'task.evidence_added': 'Evidence attached',
  'task.evidence_removed': 'Evidence removed',
  'task.verified': 'Task verified',
  'task.verification_withdrawn': 'Verification withdrawn',
  'task.removed': 'Task removed',
  'program.created': 'Research program added',
  'program.updated': 'Research program edited',
  'program.archived': 'Research program archived',
  'program.restored': 'Research program restored',
  'hypothesis.created': 'Hypothesis added',
  'hypothesis.updated': 'Hypothesis edited',
  'hypothesis.preregistered': 'Hypothesis pre-registered',
  'hypothesis.verdict_set': 'Verdict recorded',
  'hypothesis.verdict_reset': 'Verdict reset',
  'experiment.recorded': 'Experiment recorded',
  'experiment.evidence_added': 'Evidence attached',
  'experiment.withdrawn': 'Experiment withdrawn',
  'settings.updated': 'IDE address changed',
  'proposals.imported': 'Proposals imported',
  'backup.restored': 'Backup restored',
}

export function actionLabel(action: string): string {
  return ACTION_LABEL[action] ?? action
}
