import assert from 'node:assert/strict'
import { test } from 'node:test'

import { governanceState } from '../lib/mission/governance.ts'
import { bundleCounts, PROPOSAL_BUNDLES } from '../lib/mission/proposals.ts'
import { validateDoc } from '../lib/mission/validate.ts'
import { session } from './helpers.mjs'

const newTask = (projectId, title, extra = {}) => ({
  type: 'task.create',
  projectId,
  milestoneId: null,
  title,
  doneWhen: '',
  notes: '',
  asProposal: false,
  ...extra,
})

function withProject(name = 'osiris-cli') {
  const run = session()
  run.run({ type: 'project.create', name, summary: '' })
  return { run, projectId: run.project(name).id }
}

test('a project can be created, edited, archived and restored', () => {
  const run = session()
  const created = run.run({ type: 'project.create', name: '  osiris-cli  ', summary: 'Governed console' })
  const id = run.project('osiris-cli').id
  assert.deepEqual(created.events.map((event) => event.action), ['project.created'])
  assert.equal(run.doc.projects[0].origin, 'operator')

  run.run({ type: 'project.update', id, name: 'osiris-cli', summary: 'Local-first console' })
  assert.equal(run.doc.projects[0].summary, 'Local-first console')
  run.refuses({ type: 'project.update', id, name: 'osiris-cli', summary: 'Local-first console' }, 'NO_CHANGE')
  run.refuses({ type: 'project.create', name: '   ', summary: '' }, 'INVALID')
  run.refuses({ type: 'project.create', name: 'x'.repeat(201), summary: '' }, 'INVALID')

  run.run({ type: 'project.archive', id })
  assert.notEqual(run.doc.projects[0].archivedAt, null)
  run.refuses({ type: 'project.archive', id }, 'ARCHIVED')
  run.refuses({ type: 'project.update', id, name: 'osiris-cli v2', summary: 'Local-first console' }, 'ARCHIVED')
  run.refuses(newTask(id, 'Add a test'), 'ARCHIVED')
  run.refuses({ type: 'milestone.create', projectId: id, title: 'v1', dueOn: null }, 'ARCHIVED')

  run.run({ type: 'project.restore', id })
  assert.equal(run.doc.projects[0].archivedAt, null)
  run.refuses({ type: 'project.restore', id }, 'NO_CHANGE')
  run.refuses({ type: 'project.archive', id: 'missing' }, 'NOT_FOUND')
})

test('work the operator adds is approved; a proposal cannot start until it is approved', () => {
  const { run, projectId } = withProject()

  run.run(newTask(projectId, 'Fix the decoder'))
  assert.equal(governanceState(run.task('Fix the decoder')), 'approved')

  run.run(newTask(projectId, 'Rewrite the planner', { asProposal: true }))
  const proposal = () => run.task('Rewrite the planner')
  assert.equal(governanceState(proposal()), 'proposed')

  run.refuses({ type: 'task.move', id: proposal().id, status: 'doing' }, 'NOT_APPROVED')
  run.refuses({ type: 'task.move', id: proposal().id, status: 'done' }, 'NOT_APPROVED')
  run.refuses({ type: 'task.verify', id: proposal().id, note: 'looked fine' }, 'NOT_APPROVED')

  const approved = run.run({ type: 'task.approve', id: proposal().id })
  assert.deepEqual(approved.events.map((event) => event.action), ['task.approved'])
  assert.equal(governanceState(proposal()), 'approved')
  run.refuses({ type: 'task.approve', id: proposal().id }, 'ALREADY_APPROVED')

  run.run({ type: 'task.move', id: proposal().id, status: 'doing' })
  assert.equal(proposal().status, 'doing')
  assert.equal(governanceState(proposal()), 'approved')
})

test('finished work stays unverified until evidence is attached and the operator verifies it', () => {
  const { run, projectId } = withProject()
  run.run(newTask(projectId, 'Fix the decoder', { doneWhen: 'Both decode paths agree.' }))
  const task = () => run.task('Fix the decoder')
  const id = task().id

  run.refuses({ type: 'task.verify', id, note: 'done' }, 'NOT_DONE')
  run.run({ type: 'task.move', id, status: 'done' })
  assert.equal(governanceState(task()), 'unverified')

  run.refuses({ type: 'task.verify', id, note: 'I am sure it works' }, 'NEEDS_EVIDENCE')

  run.run({ type: 'task.addEvidence', id, kind: 'file', ref: 'test-runs/qdecode.log' })
  run.refuses({ type: 'task.verify', id, note: '   ' }, 'INVALID')
  assert.equal(governanceState(task()), 'unverified')

  const verified = run.run({ type: 'task.verify', id, note: 'Re-ran the 34 decoder tests: all passed.' })
  assert.equal(governanceState(task()), 'verified')
  assert.equal(task().verificationNote, 'Re-ran the 34 decoder tests: all passed.')
  assert.equal(verified.events[0].action, 'task.verified')
  assert.equal(verified.events[0].detail, 'Re-ran the 34 decoder tests: all passed.')
  run.refuses({ type: 'task.verify', id, note: 'again' }, 'ALREADY_VERIFIED')
})

test('a verified task cannot be quietly changed', () => {
  const { run, projectId } = withProject()
  run.run(newTask(projectId, 'Fix the decoder', { doneWhen: 'Both decode paths agree.' }))
  const task = () => run.task('Fix the decoder') ?? run.doc.tasks[0]
  const id = task().id
  run.run({ type: 'task.move', id, status: 'done' })
  run.run({ type: 'task.addEvidence', id, kind: 'commit', ref: 'eae1198d' })
  run.run({ type: 'task.verify', id, note: 'Read the diff and re-ran the tests.' })
  const evidenceId = task().evidence[0].id

  run.refuses({ type: 'task.move', id, status: 'doing' }, 'VERIFIED')
  run.refuses({ type: 'task.removeEvidence', id, evidenceId }, 'VERIFIED')
  run.refuses(
    { type: 'task.update', id, milestoneId: null, title: 'Fix the decoder', doneWhen: 'Anything decodes.', notes: '' },
    'VERIFIED',
  )
  run.refuses(
    { type: 'task.update', id, milestoneId: null, title: 'Something else', doneWhen: 'Both decode paths agree.', notes: '' },
    'VERIFIED',
  )

  run.run({
    type: 'task.update',
    id,
    milestoneId: null,
    title: 'Fix the decoder',
    doneWhen: 'Both decode paths agree.',
    notes: 'See E-55.',
  })
  assert.equal(governanceState(task()), 'verified')

  run.run({ type: 'task.addEvidence', id, kind: 'file', ref: 'test-runs/qdecode.log' })
  run.run({ type: 'task.removeEvidence', id, evidenceId })
  assert.equal(governanceState(task()), 'verified')

  run.refuses({ type: 'task.withdrawVerification', id, reason: '' }, 'INVALID')
  const withdrawn = run.run({ type: 'task.withdrawVerification', id, reason: 'The log was from the old decoder.' })
  assert.equal(governanceState(task()), 'unverified')
  assert.equal(task().verificationNote, null)
  assert.equal(withdrawn.events[0].detail, 'The log was from the old decoder.')
  run.refuses({ type: 'task.withdrawVerification', id, reason: 'again' }, 'NOT_VERIFIED')

  run.run({ type: 'task.move', id, status: 'doing' })
  assert.equal(governanceState(task()), 'approved')
})

test('output of /api/pqa/verify cannot be attached as evidence, so it can never verify anything', () => {
  const { run, projectId } = withProject('quantum-ide')
  run.run(newTask(projectId, 'Submit the experiment'))
  const id = run.task('Submit the experiment').id
  run.run({ type: 'task.move', id, status: 'done' })

  run.refuses({ type: 'task.addEvidence', id, kind: 'url', ref: 'http://localhost:3000/api/pqa/verify' }, 'UNTRUSTED_SOURCE')
  run.refuses({ type: 'task.addEvidence', id, kind: 'file', ref: 'POST /API/PQA/VERIFY said verified: true' }, 'UNTRUSTED_SOURCE')
  assert.equal(run.task('Submit the experiment').evidence.length, 0)
  run.refuses({ type: 'task.verify', id, note: 'The verify endpoint said VALID.' }, 'NEEDS_EVIDENCE')
  assert.equal(governanceState(run.task('Submit the experiment')), 'unverified')
})

test('evidence is validated, de-duplicated and logged', () => {
  const { run, projectId } = withProject()
  run.run(newTask(projectId, 'Ship P-1'))
  const id = run.task('Ship P-1').id

  const added = run.run({ type: 'task.addEvidence', id, kind: 'commit', ref: 'EAE1198D' })
  assert.equal(added.events[0].detail, 'Commit: eae1198d')
  run.refuses({ type: 'task.addEvidence', id, kind: 'commit', ref: 'eae1198d' }, 'DUPLICATE')
  run.refuses({ type: 'task.addEvidence', id, kind: 'commit', ref: 'latest' }, 'INVALID')
  run.refuses({ type: 'task.addEvidence', id, kind: 'url', ref: 'javascript:alert(1)' }, 'INVALID')
  run.refuses({ type: 'task.removeEvidence', id, evidenceId: 'missing' }, 'NOT_FOUND')
})

test('removing a milestone keeps its tasks, and a milestone cannot be borrowed from another project', () => {
  const { run, projectId } = withProject('XT505')
  run.run({ type: 'project.create', name: 'qLDPC', summary: '' })
  const otherId = run.project('qLDPC').id

  run.run({ type: 'milestone.create', projectId, title: 'Leave A0', dueOn: '2026-12-01' })
  const milestoneId = run.doc.milestones[0].id
  run.run(newTask(projectId, 'Gate 1', { milestoneId }))
  assert.equal(run.task('Gate 1').milestoneId, milestoneId)

  run.refuses(newTask(otherId, 'Borrowed', { milestoneId }), 'INVALID')
  run.refuses({ type: 'milestone.create', projectId, title: 'Bad date', dueOn: '12/01/2026' }, 'INVALID')
  run.refuses({ type: 'milestone.update', id: milestoneId, title: 'Leave A0', dueOn: '2026-12-01' }, 'NO_CHANGE')

  const removed = run.run({ type: 'milestone.remove', id: milestoneId })
  assert.equal(run.doc.milestones.length, 0)
  assert.equal(run.task('Gate 1').milestoneId, null)
  assert.equal(removed.events[0].detail, '1 task stayed in the project.')
})

test('a removed task leaves a record of the state it was in', () => {
  const { run, projectId } = withProject()
  run.run(newTask(projectId, 'Spike', { asProposal: true }))
  const removed = run.run({ type: 'task.remove', id: run.task('Spike').id })
  assert.equal(run.doc.tasks.length, 0)
  assert.equal(removed.events[0].action, 'task.removed')
  assert.equal(removed.events[0].detail, 'It was proposed.')
})

function withHypothesis() {
  const { run, projectId } = withProject('bridge')
  run.run({ type: 'program.create', projectId, title: 'DD policy', question: 'Does staggering help?' })
  const programId = run.doc.programs[0].id
  run.run({
    type: 'hypothesis.create',
    programId,
    statement: 'Staggered XY4 beats synchronous XY4 by 0.5 pp.',
    decisionRule: 'lower95(B - A) > drift_rms(aa)',
  })
  return { run, projectId, programId, hypothesis: () => run.doc.hypotheses[0] }
}

const experiment = (programId, hypothesisId, ranAt, extra = {}) => ({
  type: 'experiment.create',
  programId,
  hypothesisId,
  title: 'ibm_fez run 1',
  ranAt,
  executionClass: 'measured',
  summary: 'B - A = 0.2 pp, inside the A/A drift.',
  evidence: [{ kind: 'file', ref: 'runs/fez-1/counts.json' }],
  ...extra,
})

test('a research program can be tied to a project and moved', () => {
  const { run, projectId, programId } = withHypothesis()
  assert.equal(run.doc.programs[0].projectId, projectId)

  run.run({ type: 'program.update', id: programId, projectId: null, title: 'DD policy', question: 'Does staggering help?' })
  assert.equal(run.doc.programs[0].projectId, null)
  run.refuses({ type: 'program.create', projectId: 'missing', title: 'x', question: '' }, 'NOT_FOUND')

  run.run({ type: 'program.archive', id: programId })
  run.refuses({ type: 'hypothesis.create', programId, statement: 'x', decisionRule: '' }, 'ARCHIVED')
  run.run({ type: 'program.restore', id: programId })
})

test('pre-registration freezes the wording and needs a decision rule', () => {
  const { run, programId, hypothesis } = withHypothesis()
  run.run({ type: 'hypothesis.create', programId, statement: 'No rule yet.', decisionRule: '' })
  run.refuses({ type: 'hypothesis.preregister', id: run.doc.hypotheses[1].id }, 'NEEDS_RULE')

  const frozen = run.run({ type: 'hypothesis.preregister', id: hypothesis().id })
  assert.notEqual(hypothesis().preRegisteredAt, null)
  assert.equal(
    frozen.events[0].detail,
    'Statement: Staggered XY4 beats synchronous XY4 by 0.5 pp.\nDecision rule: lower95(B - A) > drift_rms(aa)',
  )

  run.refuses({ type: 'hypothesis.preregister', id: hypothesis().id }, 'LOCKED')
  run.refuses(
    { type: 'hypothesis.update', id: hypothesis().id, statement: 'Staggered XY4 beats it by 0.1 pp.', decisionRule: 'x' },
    'LOCKED',
  )
})

test('a verdict needs an experiment with evidence, and says whether it is confirmatory', () => {
  const { run, programId, hypothesis } = withHypothesis()
  const id = hypothesis().id

  run.refuses({ type: 'hypothesis.setVerdict', id, verdict: 'supported', note: 'It looks right.' }, 'NEEDS_EXPERIMENT')
  run.refuses({ type: 'hypothesis.setVerdict', id, verdict: 'null', note: 'No effect.' }, 'NEEDS_EXPERIMENT')

  run.run(experiment(programId, id, '2026-11-14T09:00:00.000Z', { evidence: [] }))
  run.refuses({ type: 'hypothesis.setVerdict', id, verdict: 'null', note: 'No effect.' }, 'NEEDS_EXPERIMENT')

  const recorded = run.run(experiment(programId, id, '2026-11-14T10:00:00.000Z', { title: 'ibm_fez run 2' }))
  assert.match(recorded.events[0].detail, /^Measured result, 1 evidence reference\. Exploratory:/)

  run.refuses({ type: 'hypothesis.setVerdict', id, verdict: 'null', note: '' }, 'INVALID')
  const verdict = run.run({ type: 'hypothesis.setVerdict', id, verdict: 'null', note: 'Inside the A/A drift.' })
  assert.equal(hypothesis().verdict, 'null')
  assert.equal(verdict.events[0].detail, 'Null (exploratory). Inside the A/A drift.')
  run.refuses({ type: 'hypothesis.preregister', id }, 'HAS_VERDICT')

  run.run({ type: 'hypothesis.setVerdict', id, verdict: 'open', note: '' })
  assert.equal(hypothesis().verdictAt, null)

  run.run({ type: 'hypothesis.preregister', id })
  const afterFreeze = new Date(Date.parse(hypothesis().preRegisteredAt) + 30_000).toISOString()
  const confirmatory = run.run(experiment(programId, id, afterFreeze, { title: 'ibm_fez run 3' }))
  assert.match(confirmatory.events[0].detail, /Run after the hypothesis was pre-registered\.$/)

  const second = run.run({ type: 'hypothesis.setVerdict', id, verdict: 'null', note: 'Decision rule not met.' })
  assert.equal(second.events[0].detail, 'Null (confirmatory). Decision rule not met.')

  const noEvidenceNeeded = run.run({ type: 'hypothesis.setVerdict', id, verdict: 'not-evaluated', note: 'Design changed.' })
  assert.equal(noEvidenceNeeded.events[0].detail, 'Not evaluated. Design changed.')
})

test('withdrawing the only experiment behind a verdict resets the verdict', () => {
  const { run, programId, hypothesis } = withHypothesis()
  const id = hypothesis().id
  run.run(experiment(programId, id, '2026-11-14T10:00:00.000Z'))
  run.run({ type: 'hypothesis.setVerdict', id, verdict: 'refuted', note: 'B was worse than A.' })
  const experimentId = run.doc.experiments[0].id

  run.refuses({ type: 'experiment.withdraw', id: experimentId, reason: ' ' }, 'INVALID')
  const withdrawn = run.run({ type: 'experiment.withdraw', id: experimentId, reason: 'Counts were decoded with the header bug.' })

  assert.deepEqual(withdrawn.events.map((event) => event.action), ['experiment.withdrawn', 'hypothesis.verdict_reset'])
  assert.equal(hypothesis().verdict, 'open')
  assert.equal(hypothesis().verdictNote, '')
  assert.equal(run.doc.experiments[0].withdrawalReason, 'Counts were decoded with the header bug.')
  run.refuses({ type: 'experiment.withdraw', id: experimentId, reason: 'again' }, 'NO_CHANGE')
  run.refuses({ type: 'experiment.addEvidence', id: experimentId, kind: 'commit', ref: 'eae1198d' }, 'WITHDRAWN')
  validateDoc(run.doc)
})

test('an experiment record is checked before it is kept', () => {
  const { run, programId, hypothesis } = withHypothesis()
  const id = hypothesis().id
  const future = new Date(Date.parse(run.nextTime()) + 60 * 60 * 1000).toISOString()

  run.refuses(experiment(programId, id, future), 'INVALID')
  run.refuses(experiment(programId, id, 'yesterday'), 'INVALID')
  run.refuses(experiment(programId, id, '2026-11-14T10:00:00.000Z', { executionClass: 'proven' }), 'INVALID')
  run.refuses(experiment(programId, id, '2026-11-14T10:00:00.000Z', { summary: '' }), 'INVALID')
  run.refuses(experiment(programId, 'missing', '2026-11-14T10:00:00.000Z'), 'NOT_FOUND')
  run.refuses(
    experiment(programId, id, '2026-11-14T10:00:00.000Z', {
      evidence: [{ kind: 'url', ref: 'http://localhost:3000/api/pqa/verify' }],
    }),
    'UNTRUSTED_SOURCE',
  )
  assert.equal(run.doc.experiments.length, 0)

  run.run(experiment(programId, null, '2026-11-14T10:00:00+01:00'))
  assert.equal(run.doc.experiments[0].ranAt, '2026-11-14T09:00:00.000Z')
  assert.equal(run.doc.experiments[0].hypothesisId, null)
})

test('the IDE address is validated before it is saved', () => {
  const run = session()
  run.run({ type: 'settings.update', ideBaseUrl: 'http://127.0.0.1:3000/' })
  assert.equal(run.doc.settings.ideBaseUrl, 'http://127.0.0.1:3000')
  run.refuses({ type: 'settings.update', ideBaseUrl: 'http://127.0.0.1:3000' }, 'NO_CHANGE')
  run.refuses({ type: 'settings.update', ideBaseUrl: 'javascript:alert(1)' }, 'INVALID')
})

test('imported records arrive as proposals, name their source, and can be imported once', () => {
  const bundle = PROPOSAL_BUNDLES[0]
  const counts = bundleCounts(bundle)
  assert.deepEqual(counts, { projects: 3, milestones: 1, tasks: 22, programs: 1, hypotheses: 1 })

  const run = session()
  const imported = run.run({ type: 'proposals.import', bundleId: bundle.id })

  assert.equal(run.doc.projects.length, 3)
  assert.equal(run.doc.tasks.length, 22)
  assert.ok(run.doc.tasks.every((task) => governanceState(task) === 'proposed'))
  assert.ok(run.doc.tasks.every((task) => task.status === 'todo' && task.evidence.length === 0))
  assert.ok(run.doc.tasks.every((task) => task.origin === 'import' && task.sourceRef.length > 0))
  assert.ok(run.doc.projects.every((project) => project.origin === 'import' && project.sourceRef.length > 0))
  assert.equal(run.doc.experiments.length, 0)
  assert.deepEqual(run.doc.hypotheses.map((hypothesis) => hypothesis.verdict), ['not-evaluated'])
  assert.ok(run.doc.hypotheses.every((hypothesis) => hypothesis.preRegisteredAt === null))

  const gates = run.doc.tasks.filter((task) => task.title.startsWith('Gate '))
  assert.equal(gates.length, 7)
  assert.equal(gates.filter((task) => task.milestoneId === run.doc.milestones[0].id).length, 5)

  assert.deepEqual(
    imported.events.map((event) => event.action),
    ['proposals.imported', 'project.created', 'project.created', 'project.created'],
  )
  assert.equal(
    imported.events[0].detail,
    '3 projects, 22 tasks, 1 milestone, 1 research program and 1 hypothesis. Every task is a proposal until it is approved.',
  )
  assert.deepEqual(
    imported.events.slice(1).map((event) => [event.project_id, event.detail]),
    [
      [run.doc.projects[0].id, 'Imported from: Sprint 1 plan, 15 Nov 2026. 9 tasks, all proposed.'],
      [run.doc.projects[1].id, 'Imported from: Evidence reconciliation, 15 Nov 2026. 6 tasks, all proposed.'],
      [run.doc.projects[2].id, 'Imported from: XT505 status report, 10 Nov 2026. 7 tasks, all proposed.'],
    ],
  )
  validateDoc(run.doc)

  run.refuses({ type: 'proposals.import', bundleId: bundle.id }, 'DUPLICATE')
  run.refuses({ type: 'proposals.import', bundleId: 'unknown' }, 'NOT_FOUND')
})

test('every change is logged against its subject and project', () => {
  const { run, projectId } = withProject()
  const created = run.run(newTask(projectId, 'Fix the decoder'))
  const [event] = created.events
  assert.deepEqual(event, {
    actor: 'operator',
    action: 'task.created',
    subject_type: 'task',
    subject_id: run.task('Fix the decoder').id,
    subject_title: 'Fix the decoder',
    project_id: projectId,
    detail: 'Approved on creation.',
  })

  const moved = run.run({ type: 'task.move', id: run.task('Fix the decoder').id, status: 'doing' })
  assert.equal(moved.events[0].detail, 'From To do to In progress.')
  run.refuses({ type: 'task.move', id: run.task('Fix the decoder').id, status: 'doing' }, 'NO_CHANGE')
  run.refuses({ type: 'task.move', id: run.task('Fix the decoder').id, status: 'shipped' }, 'INVALID')
  run.refuses({ type: 'unknown.command' }, 'INVALID')
})
