/**
 * Deep-link builders and RFC 8785 PCID verification helpers for Quantum Agent Lab.
 *
 * All links target the canonical apex https://quantumagentlab.com/ (never www. or
 * lookalike hosts) with ?source=quantumosiris&mode=verify and omit undefined or
 * malformed optional parameters cleanly.
 */

import { canonicalize, sha256Digest } from './canonical.ts'

export const QUANTUM_AGENT_LAB_BASE = 'https://quantumagentlab.com'
export const QUANTUM_AGENT_LAB_APEX = 'https://quantumagentlab.com/'

const HEX_64 = /^[0-9a-f]{64}$/
const BIDI_CONTROL = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/
const FORBIDDEN_LITERALS = new Set(['undefined', 'null', 'nan', 'infinity', '-infinity'])
const FLOAT_LIKE = /^-?\d+\.\d+$|^-?\d+(?:\.\d+)?e[+-]?\d+$/i

export interface AgentLabReplayTarget {
  campaign?: string | null
  doi?: string | null
  qpySha256?: string | null
  pcid?: string | null
  backend?: string | null
}

function cleanTextParam(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (FORBIDDEN_LITERALS.has(trimmed.toLowerCase())) return null
  if (FLOAT_LIKE.test(trimmed)) return null
  if (BIDI_CONTROL.test(trimmed)) return null
  return trimmed
}

export function normalizeHexDigestParam(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  const stripped = trimmed.replace(/^sha256:/i, '').toLowerCase()
  return HEX_64.test(stripped) ? stripped : null
}

/**
 * Builds a URL-encoded verification deep link to the canonical Quantum Agent Lab apex:
 * https://quantumagentlab.com/?source=quantumosiris&mode=verify&campaign=...&doi=...&backend=...&qpy_sha256=...&pcid=...
 */
export function buildQuantumAgentLabReplayUrl(target: AgentLabReplayTarget): string {
  const params = new URLSearchParams()
  params.set('source', 'quantumosiris')
  params.set('mode', 'verify')

  const campaign = cleanTextParam(target.campaign)
  const doi = cleanTextParam(target.doi)
  const backend = cleanTextParam(target.backend)
  const qpySha256 = normalizeHexDigestParam(target.qpySha256)
  const pcid = normalizeHexDigestParam(target.pcid)

  if (campaign) params.set('campaign', campaign)
  if (doi) params.set('doi', doi)
  if (backend) params.set('backend', backend)
  if (qpySha256) params.set('qpy_sha256', qpySha256)
  if (pcid) params.set('pcid', pcid)

  return `${QUANTUM_AGENT_LAB_APEX}?${params.toString()}`
}

/**
 * Scans raw JSON text outside string literals to catch lexical floating-point tokens
 * such as `1.0` or `1e3` that `JSON.parse` would silently coerce into JS integers.
 */
function hasLexicalFloatToken(rawJson: string): boolean {
  let inString = false
  let escaped = false
  let token = ''

  const flushToken = (): boolean => {
    if (!token) return false
    const current = token
    token = ''
    if (/^-?\d/.test(current) && (current.includes('.') || current.includes('e') || current.includes('E'))) {
      return true
    }
    return false
  }

  for (let i = 0; i < rawJson.length; i++) {
    const ch = rawJson[i]
    if (inString) {
      if (escaped) {
        escaped = false
      } else if (ch === '\\') {
        escaped = true
      } else if (ch === '"') {
        inString = false
      }
      continue
    }
    if (ch === '"') {
      if (flushToken()) return true
      inString = true
      continue
    }
    if (/[\s,\[\]{}:]/.test(ch)) {
      if (flushToken()) return true
    } else {
      token += ch
    }
  }
  return flushToken()
}

export type Rfc8785ReplayVerification =
  | {
      ok: true
      canonical: string
      sha256: string
      pcid: string
      replayUrl: string
      extracted: {
        campaign?: string
        doi?: string
        backend?: string
        qpySha256?: string
      }
    }
  | {
      ok: false
      error: string
      replayUrl: null
    }

/**
 * Canonicalizes and hashes an untrusted JSON string under OSIRIS-CANONICAL-JSON-V1 (RFC 8785
 * strict subset) and derives its Quantum Agent Lab PCID verification URL. Fails closed on
 * syntax errors, lexical/numeric floats, Unicode bidi controls, non-ASCII keys, or missing WebCrypto.
 */
export async function verifyRfc8785PayloadForReplay(rawJson: string): Promise<Rfc8785ReplayVerification> {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    return { ok: false, error: 'Enter a JSON object payload to canonicalize.', replayUrl: null }
  }
  if (BIDI_CONTROL.test(rawJson)) {
    return { ok: false, error: 'Unicode bidirectional control characters cannot be hashed.', replayUrl: null }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid JSON input.',
      replayUrl: null,
    }
  }

  if (hasLexicalFloatToken(rawJson)) {
    return {
      ok: false,
      error: 'Floating-point number literals are refused under OSIRIS-CANONICAL-JSON-V1; use safe integers or exact strings.',
      replayUrl: null,
    }
  }

  try {
    const canonical = canonicalize(parsed)
    const sha256 = await sha256Digest(canonical)
    const pcid = normalizeHexDigestParam(sha256)
    if (!pcid) {
      return { ok: false, error: 'Computed digest did not match sha256:<64-hex>.', replayUrl: null }
    }

    const record =
      parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {}

    const campaign = cleanTextParam(record.campaign) ?? undefined
    const backend = cleanTextParam(record.backend) ?? undefined
    const qpySha256 = normalizeHexDigestParam(record.qpy_sha256 ?? record.qpySha256) ?? undefined
    const doi = cleanTextParam(record.zenodo_doi ?? record.doi) ?? undefined

    const replayUrl = buildQuantumAgentLabReplayUrl({
      campaign,
      doi,
      backend,
      qpySha256,
      pcid,
    })

    return {
      ok: true,
      canonical,
      sha256,
      pcid,
      replayUrl,
      extracted: { campaign, doi, backend, qpySha256 },
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'RFC 8785 canonicalization failed.',
      replayUrl: null,
    }
  }
}
