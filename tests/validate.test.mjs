import assert from 'node:assert/strict'
import { test } from 'node:test'

import { GENESIS_HASH } from '../lib/mission/canonical.ts'
import { emptyDoc, validateDoc } from '../lib/mission/validate.ts'
import { session } from './helpers.mjs'

/** One of everything: a verified task on a milestone, and a hypothesis with a verdict and its experiment. */
function populated() {
  const run = session()
  run.run({ type: 'project.create', name: 'osiris-cli', summary: '' })
  run.run({ type: 'project.create', name: 'bridge', summary: '' })
  const projectId = run.project('osiris-cli').id
  const otherProjectId = run.project('bridge').id

  run.run({ type: 'milestone.create', projectId, title: 'P-1 merged', dueOn: '2026-12-01' })
  run.run({ type: 'milestone.create', projectId: otherProjectId, title: 'Bridge v1', dueOn: null })
  const milestoneId = run.doc.milestones[0].id

  run.run({ type: 'task.create', projectId, milestoneId, title: 'Fix the decoder', doneWhen: '', notes: '', asProposal: false })
  const taskId = run.task('Fix the decoder').id
  run.run({ type: 'task.move', id: taskId, status: 'done' })
  run.run({ type: 'task.addEvidence', id: taskId, kind: 'commit', ref: 'eae1198d' })
  run.run({ type: 'task.verify', id: taskId, note: 'Re-ran the decoder tests.' })
  run.run({ type: 'task.create', projectId, milestoneId: null, title: 'Idea', doneWhen: '', notes: '', asProposal: true })

  run.run({ type: 'program.create', projectId, title: 'DD policy', question: '' })
  run.run({ type: 'program.create', projectId: null, title: 'Other program', question: '' })
  const programId = run.doc.programs[0].id
  run.run({ type: 'hypothesis.create', programId, statement: 'Staggering helps.', decisionRule: 'lower95 > drift' })
  run.run({ type: 'hypothesis.create', programId: run.doc.programs[1].id, statement: 'Unrelated.', decisionRule: '' })
  const hypothesisId = run.doc.hypotheses[0].id
  run.run({
    type: 'experiment.create',
    programId,
    hypothesisId,
    title: 'ibm_fez run 1',
    ranAt: '2026-11-14T10:00:00.000Z',
    executionClass: 'measured',
    summary: 'No difference beyond drift.',
    evidence: [{ kind: 'file', ref: 'runs/fez-1/counts.json' }],
  })
  run.run({ type: 'hypothesis.setVerdict', id: hypothesisId, verdict: 'null', note: 'Inside the drift.' })
  return run.doc
}

const entry = (seq) => ({
  seq,
  at: '2026-11-15T12:00:00.000Z',
  actor: 'operator',
  action: 'project.created',
  subject_type: 'project',
  subject_id: 'p-1',
  subject_title: 'osiris-cli',
  project_id: 'p-1',
  detail: '',
  previous_chain_hash: GENESIS_HASH,
  chain_hash: `sha256:${'a'.repeat(64)}`,
})

test('an empty document and a fully populated one are accepted', () => {
  assert.deepEqual(validateDoc(emptyDoc()), emptyDoc())
  const doc = populated()
  assert.equal(validateDoc(structuredClone(doc)).tasks.length, 2)
})

test('anything that is not a mission document is refused', () => {
  for (const value of [null, undefined, 'text', 42, [], {}, { schema: 1 }, { ...emptyDoc(), schema: 2 }]) {
    assert.throws(() => validateDoc(value), { name: 'DocError' })
  }
  assert.throws(() => validateDoc({ ...emptyDoc(), extra: true }), { message: /unexpected field "extra"/ })
  assert.throws(() => validateDoc({ ...emptyDoc(), tasks: {} }), { message: /invalid "tasks"/ })
})

test('a record with the wrong shape, a dangling link or an impossible state is refused', () => {
  const cases = [
    ['task with an unexpected field', (doc) => (doc.tasks[0].priority = 'high'), /unexpected field "priority"/],
    ['task missing a field', (doc) => delete doc.tasks[0].notes, /missing "notes"/],
    ['task title that is not text', (doc) => (doc.tasks[0].title = { html: '<b>x</b>' }), /invalid "title"/],
    ['task in a column that does not exist', (doc) => (doc.tasks[0].status = 'shipped'), /invalid "status"/],
    ['task with a date that is not a timestamp', (doc) => (doc.tasks[0].createdAt = 'yesterday'), /invalid "createdAt"/],
    ['task whose project is missing', (doc) => (doc.tasks[0].projectId = 'gone'), /has no project/],
    [
      'task on another project milestone',
      (doc) => (doc.tasks[0].milestoneId = doc.milestones[1].id),
      /milestone outside its project/,
    ],
    ['proposal already in progress', (doc) => (doc.tasks[1].status = 'doing'), /without approval/],
    [
      'proposal marked verified',
      (doc) => Object.assign(doc.tasks[1], { status: 'done', verifiedAt: doc.tasks[0].verifiedAt, verificationNote: 'ok' }),
      /without approval/,
    ],
    ['verified task that is not done', (doc) => (doc.tasks[0].status = 'doing'), /verified but not done/],
    ['verified task with no evidence', (doc) => (doc.tasks[0].evidence = []), /without admissible evidence/],
    ['verified task with no note', (doc) => (doc.tasks[0].verificationNote = null), /without a note/],
    [
      'verified task resting on /api/pqa/verify',
      (doc) => Object.assign(doc.tasks[0].evidence[0], { kind: 'url', ref: 'http://localhost:3000/api/pqa/verify' }),
      /without admissible evidence/,
    ],
    ['evidence with a malformed reference', (doc) => (doc.tasks[0].evidence[0].ref = 'latest'), /invalid "evidence"/],
    ['evidence of an unknown kind', (doc) => (doc.tasks[0].evidence[0].kind = 'note'), /invalid "evidence"/],
    ['two tasks with one id', (doc) => (doc.tasks[1].id = doc.tasks[0].id), /share the id/],
    ['milestone whose project is missing', (doc) => (doc.milestones[0].projectId = 'gone'), /has no project/],
    ['milestone with a bad due date', (doc) => (doc.milestones[0].dueOn = '12/01/2026'), /invalid "dueOn"/],
    ['program tied to a missing project', (doc) => (doc.programs[0].projectId = 'gone'), /missing project/],
    ['hypothesis with no program', (doc) => (doc.hypotheses[1].programId = 'gone'), /no research program/],
    ['verdict that is not a verdict', (doc) => (doc.hypotheses[0].verdict = 'proven'), /invalid "verdict"/],
    ['verdict with no experiment behind it', (doc) => (doc.experiments = []), /no experiment and evidence behind it/],
    [
      'verdict whose only experiment was withdrawn',
      (doc) => Object.assign(doc.experiments[0], { withdrawnAt: doc.experiments[0].createdAt, withdrawalReason: 'bad data' }),
      /no experiment and evidence behind it/,
    ],
    ['open verdict that carries a date', (doc) => (doc.hypotheses[1].verdictAt = doc.hypotheses[1].createdAt), /mismatched verdict date/],
    [
      'experiment tied to a hypothesis in another program',
      (doc) => {
        Object.assign(doc.hypotheses[0], { verdict: 'open', verdictNote: '', verdictAt: null })
        doc.experiments[0].hypothesisId = doc.hypotheses[1].id
      },
      /hypothesis outside its program/,
    ],
    ['experiment of an unknown class', (doc) => (doc.experiments[0].executionClass = 'proven'), /invalid "executionClass"/],
    ['withdrawal with no reason', (doc) => (doc.experiments[0].withdrawnAt = doc.experiments[0].createdAt), /./],
    ['IDE address that is not a web address', (doc) => (doc.settings.ideBaseUrl = 'javascript:alert(1)'), /IDE address/],
    ['log that does not start at 1', (doc) => doc.activity.push(entry(2)), /is numbered 2/],
    ['log entry with a malformed hash', (doc) => doc.activity.push({ ...entry(1), chain_hash: 'abc' }), /invalid "chain_hash"/],
    ['log entry with a fractional number', (doc) => doc.activity.push({ ...entry(1), seq: 1.5 }), /invalid "seq"/],
  ]

  const valid = populated()
  for (const [name, change, message] of cases) {
    const doc = structuredClone(valid)
    change(doc)
    assert.throws(() => validateDoc(doc), { name: 'DocError', message }, name)
  }
})

test('a well-formed log entry is accepted on shape; its hash is checked separately', () => {
  const doc = structuredClone(populated())
  doc.activity.push(entry(1))
  assert.equal(validateDoc(doc).activity.length, 1)
})
