import type { Hypothesis } from './types.ts'
import { canonicalize, sha256Digest } from './canonical.ts'

/** The text that was frozen, in the canonical form its digest is taken over. */
export function preRegistrationText(hypothesis: Hypothesis): string {
  if (hypothesis.preRegisteredAt === null) throw new Error('This hypothesis is not pre-registered.')
  return canonicalize({
    decision_rule: hypothesis.decisionRule,
    hypothesis_id: hypothesis.id,
    pre_registered_at: hypothesis.preRegisteredAt,
    statement: hypothesis.statement,
  })
}

export function preRegistrationDigest(hypothesis: Hypothesis): Promise<string> {
  return sha256Digest(preRegistrationText(hypothesis))
}
