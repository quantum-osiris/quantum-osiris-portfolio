import assert from 'node:assert/strict'
import { test } from 'node:test'

import { governanceState } from '../lib/mission/governance.ts'
import { verifyChain } from '../lib/mission/ledger.ts'
import { createRepository, STORAGE_KEY } from '../lib/mission/repository.ts'
import { emptyDoc } from '../lib/mission/validate.ts'
import { clock, memoryStorage, sequence } from './helpers.mjs'

function open(storage = memoryStorage()) {
  const time = clock()
  return { storage, repository: createRepository({ storage, now: time.read, newId: sequence() }) }
}

async function seeded() {
  const { storage, repository } = open()
  await repository.dispatch({ type: 'project.create', name: 'osiris-cli', summary: '' })
  const projectId = repository.load().projects[0].id
  await repository.dispatch({
    type: 'task.create',
    projectId,
    milestoneId: null,
    title: 'Fix the decoder',
    doneWhen: 'Both decode paths agree.',
    notes: '',
    asProposal: false,
  })
  const taskId = repository.load().tasks[0].id
  await repository.dispatch({ type: 'task.move', id: taskId, status: 'done' })
  await repository.dispatch({ type: 'task.addEvidence', id: taskId, kind: 'commit', ref: 'eae1198d' })
  await repository.dispatch({ type: 'task.verify', id: taskId, note: 'Re-ran the decoder tests.' })
  return { storage, repository, projectId, taskId }
}

test('a store that has never been written loads as empty', () => {
  const { repository } = open()
  assert.deepEqual(repository.load(), emptyDoc())
  assert.equal(repository.rawSnapshot(), null)
})

test('records and their log survive a restart', async () => {
  const { storage, repository } = await seeded()
  const before = repository.load()

  const reopened = createRepository({ storage })
  const after = reopened.load()

  assert.deepEqual(after, before)
  assert.equal(after.projects[0].name, 'osiris-cli')
  assert.equal(governanceState(after.tasks[0]), 'verified')
  assert.deepEqual(
    after.activity.map((entry) => entry.action),
    ['project.created', 'task.created', 'task.moved', 'task.evidence_added', 'task.verified'],
  )
  const report = await verifyChain(after.activity)
  assert.equal(report.ok, true)
  assert.equal(report.length, 5)
})

test('a refused change saves nothing and logs nothing', async () => {
  const { storage, repository, taskId } = await seeded()
  const before = storage.getItem(STORAGE_KEY)

  await assert.rejects(repository.dispatch({ type: 'task.move', id: taskId, status: 'doing' }), { code: 'VERIFIED' })
  await assert.rejects(
    repository.dispatch({ type: 'task.addEvidence', id: taskId, kind: 'url', ref: 'http://localhost:3000/api/pqa/verify' }),
    { code: 'UNTRUSTED_SOURCE' },
  )

  assert.equal(storage.getItem(STORAGE_KEY), before)
})

test('changes started together are applied one after another, none lost', async () => {
  const { repository } = open()
  const names = ['bridge', 'organism_sim', 'dnalang-core', 'osiris-governance', 'quantum-ide']
  await Promise.all(names.map((name) => repository.dispatch({ type: 'project.create', name, summary: '' })))

  const doc = repository.load()
  assert.deepEqual(doc.projects.map((project) => project.name).sort(), [...names].sort())
  assert.equal(doc.activity.length, 5)
  assert.equal((await verifyChain(doc.activity)).ok, true)
})

test('a failed change does not block the changes queued behind it', async () => {
  const { repository } = open()
  const results = await Promise.allSettled([
    repository.dispatch({ type: 'project.create', name: '', summary: '' }),
    repository.dispatch({ type: 'project.create', name: 'bridge', summary: '' }),
  ])
  assert.deepEqual(results.map((result) => result.status), ['rejected', 'fulfilled'])
  assert.equal(repository.load().projects.length, 1)
})

test('unreadable or rule-breaking stored records are refused, not repaired or reset', async () => {
  const { storage, repository } = await seeded()
  const good = storage.getItem(STORAGE_KEY)

  storage.setItem(STORAGE_KEY, good.slice(0, -20))
  assert.throws(() => repository.load(), { name: 'StoreError', code: 'UNREADABLE' })
  await assert.rejects(repository.dispatch({ type: 'project.create', name: 'bridge', summary: '' }), { code: 'UNREADABLE' })
  assert.equal(storage.getItem(STORAGE_KEY), good.slice(0, -20))

  const forged = JSON.parse(good)
  forged.tasks[0].evidence = []
  storage.setItem(STORAGE_KEY, JSON.stringify(forged))
  assert.throws(() => repository.load(), { name: 'DocError', message: /verified without admissible evidence/ })

  const promoted = JSON.parse(good)
  promoted.tasks.push({ ...promoted.tasks[0], id: 'forged', approvedAt: null })
  storage.setItem(STORAGE_KEY, JSON.stringify(promoted))
  assert.throws(() => repository.load(), { name: 'DocError', message: /without approval/ })
})

test('setting unreadable records aside keeps a copy and leaves an empty store', async () => {
  const { storage, repository } = await seeded()
  const raw = '{"not": "a mission document"'
  storage.setItem(STORAGE_KEY, raw)

  repository.setAside()

  assert.deepEqual(repository.load(), emptyDoc())
  const kept = storage.keys().filter((key) => key.startsWith(`${STORAGE_KEY}.set-aside.`))
  assert.equal(kept.length, 1)
  assert.equal(storage.getItem(kept[0]), raw)
})

test('a backup restores into an empty browser and the log says so', async () => {
  const { repository } = await seeded()
  const backup = repository.exportBackup()
  const original = repository.load()

  const fresh = open().repository
  const restored = await fresh.restoreBackup(backup)

  assert.deepEqual(restored.projects, original.projects)
  assert.deepEqual(restored.tasks, original.tasks)
  assert.deepEqual(restored.activity.slice(0, 5), original.activity)
  assert.equal(restored.activity.length, 6)
  assert.equal(restored.activity[5].action, 'backup.restored')
  assert.equal(restored.activity[5].detail, 'Replaced an empty log.')
  assert.equal((await verifyChain(restored.activity)).ok, true)
  assert.deepEqual(fresh.load(), restored)
})

test('restoring over existing records names the log head it replaced', async () => {
  const { repository } = await seeded()
  const backup = repository.exportBackup()
  await repository.dispatch({ type: 'project.create', name: 'bridge', summary: '' })
  const replacedHead = repository.load().activity.at(-1).chain_hash

  const restored = await repository.restoreBackup(backup)

  assert.deepEqual(restored.projects.map((project) => project.name), ['osiris-cli'])
  assert.equal(restored.activity.at(-1).detail, `Replaced a log of 6 entries, head ${replacedHead}.`)
})

test('a backup that was edited is refused and the current records are untouched', async () => {
  const { storage, repository } = await seeded()
  const before = storage.getItem(STORAGE_KEY)

  const editedLog = JSON.parse(repository.exportBackup())
  editedLog.activity[4].detail = 'Verified by someone else.'
  await assert.rejects(repository.restoreBackup(JSON.stringify(editedLog)), {
    name: 'StoreError',
    code: 'CHAIN_BROKEN',
    message: /Entry 5 was changed after it was written/,
  })

  const editedRecord = JSON.parse(repository.exportBackup())
  editedRecord.tasks[0].evidence = []
  await assert.rejects(repository.restoreBackup(JSON.stringify(editedRecord)), { name: 'DocError' })

  await assert.rejects(repository.restoreBackup('not json'), { name: 'StoreError', code: 'UNREADABLE' })
  await assert.rejects(repository.restoreBackup('{"schema": 2}'), { name: 'DocError' })

  assert.equal(storage.getItem(STORAGE_KEY), before)
})

test('a full store reports the failure instead of dropping the change silently', async () => {
  const storage = memoryStorage()
  const { repository } = open(storage)
  await repository.dispatch({ type: 'project.create', name: 'bridge', summary: '' })

  storage.setItem = () => {
    throw new Error('QuotaExceededError')
  }
  await assert.rejects(repository.dispatch({ type: 'project.create', name: 'organism_sim', summary: '' }), {
    name: 'StoreError',
    code: 'WRITE_FAILED',
  })
  assert.deepEqual(repository.load().projects.map((project) => project.name), ['bridge'])
})
