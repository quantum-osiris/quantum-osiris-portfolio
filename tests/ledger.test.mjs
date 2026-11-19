import assert from 'node:assert/strict'
import { test } from 'node:test'

import { chainHash, GENESIS_HASH } from '../lib/mission/canonical.ts'
import { appendEntries, verifyChain } from '../lib/mission/ledger.ts'

const draft = (action, detail = '') => ({
  actor: 'operator',
  action,
  subject_type: 'task',
  subject_id: 't-1',
  subject_title: 'Fix the decoder',
  project_id: 'p-1',
  detail,
})

async function sampleLog() {
  let log = await appendEntries([], [draft('task.created')], '2026-11-15T12:00:00.000Z')
  log = await appendEntries(
    log,
    [draft('task.moved', 'From To do to Done.'), draft('task.evidence_added', 'Commit: eae1198d')],
    '2026-11-15T12:01:00.000Z',
  )
  return appendEntries(log, [draft('task.verified', 'Re-ran the tests.')], '2026-11-15T12:02:00.000Z')
}

test('entries are numbered in order and each one links to the entry before it', async () => {
  const log = await sampleLog()

  assert.deepEqual(log.map((entry) => entry.seq), [1, 2, 3, 4])
  assert.equal(log[0].previous_chain_hash, GENESIS_HASH)
  for (let index = 1; index < log.length; index++) {
    assert.equal(log[index].previous_chain_hash, log[index - 1].chain_hash)
  }
  assert.equal(new Set(log.map((entry) => entry.chain_hash)).size, 4)
  assert.ok(log.every((entry) => /^sha256:[0-9a-f]{64}$/.test(entry.chain_hash)))

  assert.deepEqual(await verifyChain(log), { ok: true, length: 4, head: log[3].chain_hash })
})

test('appending does not change the log it was given', async () => {
  const log = await sampleLog()
  const frozen = Object.freeze(log.map((entry) => Object.freeze({ ...entry })))
  const longer = await appendEntries(frozen, [draft('task.removed')], '2026-11-15T12:03:00.000Z')
  assert.equal(frozen.length, 4)
  assert.equal(longer.length, 5)
  assert.deepEqual(longer.slice(0, 4), log)
})

test('an empty log has no head, so it is not reported as a checked chain', async () => {
  assert.deepEqual(await verifyChain([]), { ok: true, length: 0, head: null })
})

test('an edit, a removal or a reordering is found at the first entry it affects', async () => {
  const log = await sampleLog()
  const copy = () => log.map((entry) => ({ ...entry }))

  const cases = [
    {
      name: 'detail of entry 2 edited',
      change: (entries) => {
        entries[1].detail = 'From To do to In progress.'
        return entries
      },
      seq: 2,
      reason: /was changed after it was written/,
    },
    {
      name: 'title of entry 1 edited',
      change: (entries) => {
        entries[0].subject_title = 'Something else'
        return entries
      },
      seq: 1,
      reason: /was changed after it was written/,
    },
    {
      name: 'entry 2 removed',
      change: (entries) => entries.filter((entry) => entry.seq !== 2),
      seq: 2,
      reason: /is numbered 3/,
    },
    {
      name: 'entry 2 removed and the rest renumbered',
      change: (entries) => entries.filter((entry) => entry.seq !== 2).map((entry, index) => ({ ...entry, seq: index + 1 })),
      seq: 2,
      reason: /does not link to the entry before it/,
    },
    {
      name: 'entries 2 and 3 swapped',
      change: (entries) => [entries[0], entries[2], entries[1], entries[3]],
      seq: 2,
      reason: /is numbered 3/,
    },
    {
      name: 'hash of the last entry replaced',
      change: (entries) => {
        entries[3].chain_hash = `sha256:${'a'.repeat(64)}`
        return entries
      },
      seq: 4,
      reason: /was changed after it was written/,
    },
    {
      name: 'a field that cannot be hashed added',
      change: (entries) => {
        entries[2].weight = 0.5
        return entries
      },
      seq: 3,
      reason: /cannot be checked/,
    },
  ]

  for (const { name, change, seq, reason } of cases) {
    const report = await verifyChain(change(copy()))
    assert.equal(report.ok, false, name)
    assert.equal(report.seq, seq, name)
    assert.match(report.reason, reason, name)
  }
})

test('an entry rewritten with a fresh hash still breaks the link from the next entry', async () => {
  const log = await sampleLog()
  const forged = log.map((entry) => ({ ...entry }))
  const { chain_hash: _old, ...body } = forged[1]
  body.detail = 'From To do to In progress.'
  forged[1] = { ...body, chain_hash: await chainHash(body, body.previous_chain_hash) }

  const report = await verifyChain(forged)
  assert.equal(report.ok, false)
  assert.equal(report.seq, 3)
  assert.match(report.reason, /does not link to the entry before it/)
})

test('entries cut off the end are not detectable from the log alone: only the head hash differs', async () => {
  const log = await sampleLog()
  const cut = await verifyChain(log.slice(0, 3))
  assert.equal(cut.ok, true)
  assert.notEqual(cut.head, log[3].chain_hash)
})
