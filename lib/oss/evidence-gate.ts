/**
 * Epistemic gate for public repo and milestone status.
 *
 * A curated claim states the tier it is aiming for; live terminal proof (CI on the
 * default branch, an immutable artifact anchor) decides the tier that is shown.
 * The gate can only lower a tier, never raise it, so public status cannot outrun proof.
 */

export const EVIDENCE_TIERS = ['VERIFIED', 'AUDIT-REPORTED', 'CLAIMED', 'TODO'] as const
export type EvidenceTier = (typeof EVIDENCE_TIERS)[number]

export const EXECUTION_TAGS = ['EDGE_MOBILE', 'CLASSICAL_SIMULATOR', 'HARDWARE_EMULATOR', 'PHYSICAL_QPU'] as const
export type ExecutionTag = (typeof EXECUTION_TAGS)[number]

export const CI_STATES = ['pass', 'fail', 'skipped', 'running', 'none', 'unknown'] as const
export type CiState = (typeof CI_STATES)[number]

export type AnchorKind = 'doi' | 'sha256' | 'commit'

export interface EvidenceAnchor {
  kind: AnchorKind
  ref: string
}

export interface MilestoneClaim {
  label: string
  declared: EvidenceTier
  execution: ExecutionTag | null
  anchor: EvidenceAnchor | null
}

export interface GatedMilestone extends MilestoneClaim {
  effective: EvidenceTier
  downgradeReason: string | null
  anchorHref: string | null
}

export const TIER_MEANING: Record<EvidenceTier, string> = {
  VERIFIED: 'Immutable artifact (DOI or SHA-256) and a passing CI run on the default branch right now.',
  'AUDIT-REPORTED': 'Backed by a published artifact or pinned commit, but not re-proven by live CI.',
  CLAIMED: 'Stated in repository docs with no artifact anchor behind it.',
  TODO: 'Planned or preregistered; nothing has run yet.',
}

export const EXECUTION_MEANING: Record<ExecutionTag, string> = {
  EDGE_MOBILE: 'Runs on an Android or Termux edge device.',
  CLASSICAL_SIMULATOR: 'Produced on classical hardware or a state-vector / stabilizer simulator.',
  HARDWARE_EMULATOR: 'Compiled against a real device ISA or its emulator; no device execution.',
  PHYSICAL_QPU: 'Measured on a physical quantum processor, anchored to a published dataset.',
}

export const CI_LABEL: Record<CiState, string> = {
  pass: 'CI pass',
  fail: 'CI fail',
  skipped: 'CI skipped',
  running: 'CI running',
  none: 'No CI',
  unknown: 'CI unknown',
}

const TIER_RANK: Record<EvidenceTier, number> = { VERIFIED: 3, 'AUDIT-REPORTED': 2, CLAIMED: 1, TODO: 0 }

function lower(a: EvidenceTier, b: EvidenceTier): EvidenceTier {
  return TIER_RANK[a] <= TIER_RANK[b] ? a : b
}

const IMMUTABLE: ReadonlySet<AnchorKind> = new Set(['doi', 'sha256'])
const DOI_PATTERN = /^10\.\d{4,9}\/[^\s]+$/
const SHA256_PATTERN = /^(sha256:)?[0-9a-f]{64}$/i
const COMMIT_PATTERN = /^[0-9a-f]{7,40}$/i

/** An anchor counts only if its reference is well-formed for its kind. */
export function isWellFormedAnchor(anchor: EvidenceAnchor | null): anchor is EvidenceAnchor {
  if (!anchor || typeof anchor.ref !== 'string') return false
  switch (anchor.kind) {
    case 'doi':
      return DOI_PATTERN.test(anchor.ref)
    case 'sha256':
      return SHA256_PATTERN.test(anchor.ref)
    case 'commit':
      return COMMIT_PATTERN.test(anchor.ref)
    default:
      return false
  }
}

export function anchorHref(anchor: EvidenceAnchor | null, repoUrl: string | null): string | null {
  if (!isWellFormedAnchor(anchor)) return null
  if (anchor.kind === 'doi') return `https://doi.org/${anchor.ref}`
  if (anchor.kind === 'commit' && repoUrl) return `${repoUrl}/commit/${anchor.ref}`
  return null
}

/**
 * Lowers a declared tier to what the evidence supports:
 * - VERIFIED needs an immutable anchor (DOI / SHA-256) AND CI passing now.
 * - AUDIT-REPORTED needs any well-formed anchor.
 * - PHYSICAL_QPU needs a DOI; without one the claim is at most CLAIMED.
 * - TODO is never raised.
 */
export function gateMilestone(claim: MilestoneClaim, ci: CiState, repoUrl: string | null = null): GatedMilestone {
  const anchored = isWellFormedAnchor(claim.anchor)
  const immutable = anchored && IMMUTABLE.has(claim.anchor!.kind)
  let effective = claim.declared
  let reason: string | null = null

  if (claim.execution === 'PHYSICAL_QPU' && !(anchored && claim.anchor!.kind === 'doi')) {
    const capped = lower(effective, 'CLAIMED')
    if (capped !== effective) reason = 'PHYSICAL_QPU claims need a published dataset DOI.'
    effective = capped
  }

  if (effective === 'VERIFIED') {
    if (!immutable) {
      effective = anchored ? 'AUDIT-REPORTED' : 'CLAIMED'
      reason = 'VERIFIED needs a DOI or SHA-256 anchor.'
    } else if (ci !== 'pass') {
      effective = 'AUDIT-REPORTED'
      reason = `Default-branch CI is ${CI_LABEL[ci].replace(/^CI /, '').toLowerCase()}; VERIFIED needs a passing run.`
    }
  }

  if (effective === 'AUDIT-REPORTED' && !anchored) {
    effective = 'CLAIMED'
    reason = reason ?? 'AUDIT-REPORTED needs a DOI, SHA-256 or pinned commit.'
  }

  return {
    ...claim,
    effective,
    downgradeReason: effective === claim.declared ? null : reason,
    anchorHref: anchorHref(claim.anchor, repoUrl),
  }
}

export interface CheckSuiteSignal {
  status: string | null
  conclusion: string | null
}

const FAILING = new Set(['FAILURE', 'TIMED_OUT', 'STARTUP_FAILURE', 'ACTION_REQUIRED'])
const NOT_A_PASS = new Set(['SKIPPED', 'NEUTRAL', 'CANCELLED', 'STALE'])

/**
 * Collapses GitHub Actions check suites on the default-branch head into one state.
 * Skipped, neutral and cancelled runs never count as a pass.
 */
export function deriveCiState(suites: readonly CheckSuiteSignal[] | null): CiState {
  if (suites === null) return 'unknown'
  if (suites.length === 0) return 'none'
  if (suites.some((suite) => suite.conclusion && FAILING.has(suite.conclusion))) return 'fail'
  if (suites.some((suite) => suite.status !== 'COMPLETED')) return 'running'
  if (suites.some((suite) => !suite.conclusion || NOT_A_PASS.has(suite.conclusion))) return 'skipped'
  return suites.every((suite) => suite.conclusion === 'SUCCESS') ? 'pass' : 'skipped'
}

/** Strongest already-gated tier among shipped milestones; TODO only when nothing has shipped. */
export function headlineTier(milestones: readonly GatedMilestone[]): EvidenceTier | null {
  const live = milestones.filter((milestone) => milestone.effective !== 'TODO')
  if (live.length === 0) return milestones.length > 0 ? 'TODO' : null
  return live.reduce<EvidenceTier>((best, milestone) => (TIER_RANK[milestone.effective] > TIER_RANK[best] ? milestone.effective : best), 'TODO')
}
