export class CanonicalizationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CanonicalizationError'
  }
}

export class HashUnavailableError extends Error {
  constructor() {
    super('This page cannot compute SHA-256 here. Open it over HTTPS or on localhost to make changes.')
    this.name = 'HashUnavailableError'
  }
}

export const HASH_PREFIX = 'sha256:'
export const GENESIS_HASH = `${HASH_PREFIX}${'0'.repeat(64)}`

const ASCII_KEY = /^[\x20-\x7e]+$/
const BIDI_CONTROL = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/

/**
 * Canonical JSON for anything that gets hashed, following the five rules of the OSIRIS
 * canonical JSON spec: UTF-8, object keys sorted, no whitespace, integers and strings only
 * (a float has no single byte form across runtimes), digests written as "sha256:<hex>".
 * Unicode bidirectional control characters are rejected fail-closed.
 */
export function canonicalize(value: unknown): string {
  if (value === null) return 'null'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'string') {
    if (BIDI_CONTROL.test(value)) {
      throw new CanonicalizationError('Unicode bidirectional control characters cannot be hashed.')
    }
    return JSON.stringify(value)
  }

  if (typeof value === 'number') {
    if (!Number.isSafeInteger(value)) {
      throw new CanonicalizationError(`Only whole numbers can be hashed, got ${value}.`)
    }
    return String(value === 0 ? 0 : value)
  }

  if (Array.isArray(value)) {
    const items: string[] = []
    for (let index = 0; index < value.length; index++) {
      if (!(index in value)) throw new CanonicalizationError(`Item ${index} of a list is missing.`)
      items.push(canonicalize(value[index]))
    }
    return `[${items.join(',')}]`
  }

  if (typeof value === 'object') {
    const prototype = Object.getPrototypeOf(value)
    if (prototype !== Object.prototype && prototype !== null) {
      throw new CanonicalizationError('Only plain records can be hashed.')
    }
    const record = value as Record<string, unknown>
    const members = Object.keys(record)
      .sort()
      .map((key) => {
        if (!ASCII_KEY.test(key)) throw new CanonicalizationError(`Field name ${JSON.stringify(key)} is not plain ASCII.`)
        return `${JSON.stringify(key)}:${canonicalize(record[key])}`
      })
    return `{${members.join(',')}}`
  }

  throw new CanonicalizationError(`A value of type ${typeof value} cannot be hashed.`)
}

export async function sha256Digest(text: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle
  if (!subtle) throw new HashUnavailableError()
  const digest = await subtle.digest('SHA-256', new TextEncoder().encode(text))
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${HASH_PREFIX}${hex}`
}

/** H(n) = SHA-256( canonical(entry without chain_hash) || H(n-1) ), with both hashes in "sha256:<hex>" form. */
export function chainHash(body: Record<string, unknown>, previous: string): Promise<string> {
  return sha256Digest(canonicalize(body) + previous)
}
