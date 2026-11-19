import assert from 'node:assert/strict'
import { test } from 'node:test'

import { governanceState } from '../lib/mission/governance.ts'
import {
  activeProjects,
  archivedProjects,
  decisionQueue,
  milestoneProgress,
  overviewCounts,
  programView,
  projectOverview,
} from '../lib/mission/selectors.ts'
import { session } from './helpers.mjs'

test('the four governance states follow from approval, column and verification', () => {
  const at = '2026-11-15T12:00:00.000Z'
  const table = [
    [{ approvedAt: null, status: 'todo', verifiedAt: null }, 'proposed'],
    [{ approvedAt: at, status: 'todo', verifiedAt: null }, 'approved'],
    [{ approvedAt: at, status: 'doing', verifiedAt: null }, 'approved'],
    [{ approvedAt: at, status: 'done', verifiedAt: null }, 'unverified'],
    [{ approvedAt: at, status: 'done', verifiedAt: at }, 'verified'],
  ]
  for (const [task, expected] of table) assert.equal(governanceState(task), expected)
})

function workspace() {
  const run = session()
  run.run({ type: 'project.create', name: 'XT505', summary: '' })
  run.run({ type: 'project.create', name: 'Shelved', summary: '' })
  const projectId = run.project('XT505').id
  const shelvedId = run.project('Shelved').id

  run.run({ type: 'milestone.create', projectId, title: 'Leave A0', dueOn: '2026-12-01' })
  run.run({ type: 'milestone.create', projectId, title: 'Later', dueOn: null })
  const [leaveA0, later] = run.doc.milestones.map((milestone) => milestone.id)

  const add = (title, extra = {}) =>
    run.run({ type: 'task.create', projectId, milestoneId: null, title, doneWhen: '', notes: '', asProposal: false, ...extra })
  const finish = (title, verify) => {
    const id = run.task(title).id
    run.run({ type: 'task.move', id, status: 'done' })
    if (verify) {
      run.run({ type: 'task.addEvidence', id, kind: 'commit', ref: 'eae1198d' })
      run.run({ type: 'task.verify', id, note: 'Checked the commit.' })
    }
  }

  add('Gate 1', { milestoneId: leaveA0 })
  add('Gate 2', { milestoneId: leaveA0 })
  add('Gate 3', { asProposal: true })
  add('Gate 4')
  finish('Gate 1', true)
  finish('Gate 2', false)

  run.run({
    type: 'task.create',
    projectId: shelvedId,
    milestoneId: null,
    title: 'Old idea',
    doneWhen: '',
    notes: '',
    asProposal: true,
  })
  run.run({ type: 'project.archive', id: shelvedId })

  run.run({ type: 'program.create', projectId, title: 'Video protocol', question: '' })
  return { run, projectId, leaveA0, later, finish }
}

test('counts cover active projects only', () => {
  const { run } = workspace()
  assert.deepEqual(activeProjects(run.doc).map((project) => project.name), ['XT505'])
  assert.deepEqual(archivedProjects(run.doc).map((project) => project.name), ['Shelved'])
  assert.deepEqual(overviewCounts(run.doc), { proposed: 1, approved: 1, unverified: 1, verified: 1 })
})

test('a milestone is only as far along as its tasks', () => {
  const { run, leaveA0, later, finish } = workspace()

  assert.deepEqual(milestoneProgress(run.doc, later), { total: 0, done: 0, verified: 0, state: 'empty' })
  assert.deepEqual(milestoneProgress(run.doc, leaveA0), { total: 2, done: 2, verified: 1, state: 'unverified' })

  const gate2 = run.task('Gate 2').id
  run.run({ type: 'task.move', id: gate2, status: 'doing' })
  assert.equal(milestoneProgress(run.doc, leaveA0).state, 'open')

  finish('Gate 2', true)
  assert.deepEqual(milestoneProgress(run.doc, leaveA0), { total: 2, done: 2, verified: 2, state: 'verified' })
})

test('a project overview names the next milestone that is not yet verified', () => {
  const { run } = workspace()
  const project = run.project('XT505')

  const overview = projectOverview(run.doc, project)
  assert.equal(overview.total, 4)
  assert.deepEqual(overview.counts, { proposed: 1, approved: 1, unverified: 1, verified: 1 })
  assert.equal(overview.nextMilestone.title, 'Leave A0')
  assert.equal(overview.programs, 1)

  run.run({ type: 'task.addEvidence', id: run.task('Gate 2').id, kind: 'commit', ref: 'eae1198d' })
  run.run({ type: 'task.verify', id: run.task('Gate 2').id, note: 'Checked.' })
  assert.equal(projectOverview(run.doc, project).nextMilestone.title, 'Later')
})

test('the decision queue lists proposals to approve, then finished work to verify', () => {
  const { run } = workspace()
  const queue = decisionQueue(run.doc)

  assert.deepEqual(
    queue.map((decision) => [decision.kind, decision.task.title, decision.project.name]),
    [
      ['approve', 'Gate 3', 'XT505'],
      ['verify', 'Gate 2', 'XT505'],
    ],
  )
})

test('a program view gathers its project, hypotheses and experiments', () => {
  const { run, projectId } = workspace()
  const program = run.doc.programs[0]
  run.run({ type: 'hypothesis.create', programId: program.id, statement: 'The stream is RTSP.', decisionRule: '' })

  const view = programView(run.doc, program)
  assert.equal(view.project.id, projectId)
  assert.deepEqual(view.hypotheses.map((hypothesis) => hypothesis.statement), ['The stream is RTSP.'])
  assert.deepEqual(view.experiments, [])
})
