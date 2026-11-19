import type { ActivityEntry } from './types.ts'
import type { ActivityDraft } from './reducer.ts'
import { chainHash, GENESIS_HASH } from './canonical.ts'

export async function appendEntries(
  activity: readonly ActivityEntry[],
  drafts: readonly ActivityDraft[],
  at: string,
): Promise<ActivityEntry[]> {
  const next = [...activity]
  for (const draft of drafts) {
    const previous = next.length === 0 ? GENESIS_HASH : next[next.length - 1].chain_hash
    const body = { ...draft, seq: next.length + 1, at, previous_chain_hash: previous }
    next.push({ ...body, chain_hash: await chainHash(body, previous) })
  }
  return next
}

export type ChainReport =
  | { ok: true; length: number; head: string | null }
  | { ok: false; length: number; seq: number; reason: string }

/**
 * Recomputes every hash. A pass shows the entries are the ones that were written, in order,
 * relative to the head hash. It cannot show that later entries were not cut off the end,
 * so the head hash is what to keep a copy of.
 */
export async function verifyChain(activity: readonly ActivityEntry[]): Promise<ChainReport> {
  const length = activity.length
  let previous = GENESIS_HASH

  for (let index = 0; index < length; index++) {
    const entry = activity[index]
    const seq = index + 1
    if (entry.seq !== seq) return { ok: false, length, seq, reason: `Entry ${seq} is numbered ${entry.seq}.` }
    if (entry.previous_chain_hash !== previous) {
      return { ok: false, length, seq, reason: `Entry ${seq} does not link to the entry before it.` }
    }

    const { chain_hash: recorded, ...body } = entry
    let expected: string
    try {
      expected = await chainHash(body, previous)
    } catch (cause) {
      const detail = cause instanceof Error ? cause.message : 'it could not be hashed'
      return { ok: false, length, seq, reason: `Entry ${seq} cannot be checked: ${detail}` }
    }
    if (expected !== recorded) {
      return { ok: false, length, seq, reason: `Entry ${seq} was changed after it was written.` }
    }
    previous = recorded
  }

  return { ok: true, length, head: length === 0 ? null : previous }
}
