import type { Evidence, Experiment, GovernanceState, Hypothesis, Task, TaskStatus, Verdict } from './types.ts'
import { assessEvidence } from './evidence.ts'

export type Guard = { ok: true } | { ok: false; code: string; reason: string }

const allow: Guard = { ok: true }
const deny = (code: string, reason: string): Guard => ({ ok: false, code, reason })

export const VERDICTS_NEEDING_EVIDENCE: readonly Verdict[] = ['supported', 'null', 'refuted', 'artifact']

/**
 * Proposed: not yet approved by the operator. Approved: approved, not finished.
 * Unverified: reported done, evidence not checked. Verified: done, evidence checked.
 */
export function governanceState(task: Pick<Task, 'approvedAt' | 'status' | 'verifiedAt'>): GovernanceState {
  if (task.approvedAt === null) return 'proposed'
  if (task.status !== 'done') return 'approved'
  return task.verifiedAt === null ? 'unverified' : 'verified'
}

export function admissibleEvidence(items: readonly Evidence[]): Evidence[] {
  return items.filter((item) => assessEvidence(item).admissible)
}

export function canApprove(task: Task): Guard {
  return task.approvedAt === null ? allow : deny('ALREADY_APPROVED', 'This task is already approved.')
}

export function canMove(task: Task, to: TaskStatus): Guard {
  if (task.status === to) return deny('NO_CHANGE', 'The task is already there.')
  if (task.approvedAt === null) return deny('NOT_APPROVED', 'Approve this task before work starts.')
  if (task.verifiedAt !== null) {
    return deny('VERIFIED', 'Withdraw the verification before reopening this task.')
  }
  return allow
}

export function canEditCriteria(task: Task): Guard {
  return task.verifiedAt === null
    ? allow
    : deny('VERIFIED', 'Withdraw the verification before changing what this task was checked against.')
}

export function canVerify(task: Task): Guard {
  if (task.verifiedAt !== null) return deny('ALREADY_VERIFIED', 'This task is already verified.')
  if (task.approvedAt === null) return deny('NOT_APPROVED', 'Approve this task before verifying it.')
  if (task.status !== 'done') return deny('NOT_DONE', 'Mark the task done before verifying it.')
  if (admissibleEvidence(task.evidence).length === 0) {
    return deny('NEEDS_EVIDENCE', 'Attach evidence before verifying. A note alone is not evidence.')
  }
  return allow
}

export function canWithdrawVerification(task: Task): Guard {
  return task.verifiedAt === null ? deny('NOT_VERIFIED', 'This task is not verified.') : allow
}

export function canRemoveEvidence(task: Task, evidenceId: string): Guard {
  if (!task.evidence.some((item) => item.id === evidenceId)) {
    return deny('NOT_FOUND', 'That evidence is no longer attached.')
  }
  if (task.verifiedAt === null) return allow
  const remaining = task.evidence.filter((item) => item.id !== evidenceId)
  return admissibleEvidence(remaining).length > 0
    ? allow
    : deny('VERIFIED', 'This is the only evidence behind a verified task. Withdraw the verification first.')
}

/** A run counts as confirmatory only when the hypothesis was frozen before it. */
export function isConfirmatory(experiment: Experiment, hypothesis: Hypothesis): boolean {
  return hypothesis.preRegisteredAt !== null && experiment.ranAt > hypothesis.preRegisteredAt
}

export function supportingExperiments(hypothesisId: string, experiments: readonly Experiment[]): Experiment[] {
  return experiments.filter(
    (experiment) =>
      experiment.hypothesisId === hypothesisId &&
      experiment.withdrawnAt === null &&
      admissibleEvidence(experiment.evidence).length > 0,
  )
}

export function hasSupportingExperiment(hypothesisId: string, experiments: readonly Experiment[]): boolean {
  return supportingExperiments(hypothesisId, experiments).length > 0
}

export type VerdictBasis = 'confirmatory' | 'exploratory' | 'none'

export function verdictBasis(hypothesis: Hypothesis, experiments: readonly Experiment[]): VerdictBasis {
  const supporting = supportingExperiments(hypothesis.id, experiments)
  if (supporting.length === 0) return 'none'
  return supporting.some((experiment) => isConfirmatory(experiment, hypothesis)) ? 'confirmatory' : 'exploratory'
}

export function canEditHypothesis(hypothesis: Hypothesis): Guard {
  return hypothesis.preRegisteredAt === null
    ? allow
    : deny('LOCKED', 'This hypothesis is pre-registered, so its wording is frozen. Add a new hypothesis instead.')
}

export function canPreRegister(hypothesis: Hypothesis): Guard {
  if (hypothesis.preRegisteredAt !== null) return deny('LOCKED', 'This hypothesis is already pre-registered.')
  if (hypothesis.verdict !== 'open') {
    return deny('HAS_VERDICT', 'A verdict is already recorded, so it is too late to pre-register.')
  }
  if (hypothesis.decisionRule.trim() === '') {
    return deny('NEEDS_RULE', 'Write the decision rule before pre-registering.')
  }
  return allow
}

export function canSetVerdict(hypothesis: Hypothesis, verdict: Verdict, experiments: readonly Experiment[]): Guard {
  if (hypothesis.verdict === verdict) return deny('NO_CHANGE', 'That is already the verdict.')
  if (!VERDICTS_NEEDING_EVIDENCE.includes(verdict)) return allow
  return hasSupportingExperiment(hypothesis.id, experiments)
    ? allow
    : deny('NEEDS_EXPERIMENT', 'Record an experiment with evidence for this hypothesis before giving that verdict.')
}
