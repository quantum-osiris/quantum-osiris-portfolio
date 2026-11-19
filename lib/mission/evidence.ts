import type { Evidence, EvidenceKind } from './types.ts'

export const EVIDENCE_PLACEHOLDER: Record<EvidenceKind, string> = {
  url: 'https://github.com/owner/repo/pull/12',
  commit: '5de6ca4',
  sha256: '64 hex characters',
  file: 'test-runs/node-tests.log',
  receipt: 'r-1a2b',
}

export interface UntrustedSource {
  id: string
  marker: string
  reason: string
}

/** Sources whose output never counts as evidence, whatever it says. */
export const UNTRUSTED_EVIDENCE_SOURCES: readonly UntrustedSource[] = [
  {
    id: 'F-30',
    marker: '/api/pqa/verify',
    reason:
      'Finding F-30: /api/pqa/verify can report success without verifying anything, so its output is not evidence.',
  },
]

const MAX_REF_LENGTH = 500
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/

export type RefResult = { ok: true; ref: string } | { ok: false; reason: string }

export function normalizeEvidenceRef(kind: EvidenceKind, raw: string): RefResult {
  if (typeof raw !== 'string') return { ok: false, reason: 'Enter a reference.' }
  const ref = raw.trim()
  if (ref.length === 0) return { ok: false, reason: 'Enter a reference.' }
  if (ref.length > MAX_REF_LENGTH) {
    return { ok: false, reason: `Keep the reference under ${MAX_REF_LENGTH} characters.` }
  }
  if (CONTROL_CHARACTERS.test(ref)) return { ok: false, reason: 'Keep the reference on one line.' }

  switch (kind) {
    case 'url': {
      let url: URL
      try {
        url = new URL(ref)
      } catch {
        return { ok: false, reason: 'Enter a full link that starts with https:// or http://.' }
      }
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        return { ok: false, reason: 'Enter a full link that starts with https:// or http://.' }
      }
      if (url.username !== '' || url.password !== '') {
        return { ok: false, reason: 'Remove the user name and password from the link.' }
      }
      return { ok: true, ref: url.href }
    }
    case 'commit':
      return /^[0-9a-f]{7,40}$/i.test(ref)
        ? { ok: true, ref: ref.toLowerCase() }
        : { ok: false, reason: 'A commit is 7 to 40 hex characters.' }
    case 'sha256': {
      const hex = ref.replace(/^sha256:/i, '')
      return /^[0-9a-f]{64}$/i.test(hex)
        ? { ok: true, ref: `sha256:${hex.toLowerCase()}` }
        : { ok: false, reason: 'A SHA-256 digest is 64 hex characters.' }
    }
    case 'file':
    case 'receipt':
      return { ok: true, ref }
    default:
      return { ok: false, reason: 'Choose what kind of reference this is.' }
  }
}

function comparable(ref: string): string {
  let text = ref
  for (let pass = 0; pass < 3; pass++) {
    let decoded: string
    try {
      decoded = decodeURIComponent(text)
    } catch {
      break
    }
    if (decoded === text) break
    text = decoded
  }

  text = text.toLowerCase().replace(/\\/g, '/')
  let before: string
  do {
    before = text
    text = text
      .replace(/\/{2,}/g, '/')
      .replace(/\/\.(?=\/|$)/g, '')
      .replace(/\/[^/]+\/\.\.(?=\/|$)/g, '')
  } while (text !== before)
  return text
}

export function untrustedSourceFor(ref: string): UntrustedSource | null {
  const text = comparable(ref)
  return UNTRUSTED_EVIDENCE_SOURCES.find((source) => text.includes(source.marker)) ?? null
}

export type Assessment = { admissible: true } | { admissible: false; reason: string }

/** Admissible means a well-formed reference that does not point at a known-unreliable source. */
export function assessEvidence(evidence: Pick<Evidence, 'kind' | 'ref'>): Assessment {
  const normalized = normalizeEvidenceRef(evidence.kind, evidence.ref)
  if (!normalized.ok) return { admissible: false, reason: normalized.reason }
  const untrusted = untrustedSourceFor(normalized.ref)
  return untrusted ? { admissible: false, reason: untrusted.reason } : { admissible: true }
}
