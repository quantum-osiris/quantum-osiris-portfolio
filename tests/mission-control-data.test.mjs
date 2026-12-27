import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  DEFAULT_MISSION_CONTROL_FILTERS,
  DEFINITION_OF_DONE,
  EPICS,
  KANBAN_LANES,
  PRIORITY_LEVELS,
  SNAPSHOT_MODE_NOTICE,
  WORK_PACKAGES,
  filterWorkPackages,
  workPackagesByLane,
} from '../lib/mission-control-data.ts'

test('all five required epics are present', () => {
  const ids = EPICS.map((e) => e.id)
  for (const id of ['EPIC-HORUS-S11', 'EPIC-CFG-31', 'EPIC-NEXUS-ANDROID', 'EPIC-QAL-IDE', 'EPIC-QEC-2027']) {
    assert.ok(ids.includes(id), `missing epic ${id}`)
  }
})

test('kanban lanes are Backlog, Active Sprint, Gate Verification, Shipped (main)', () => {
  assert.deepEqual(
    KANBAN_LANES.map((l) => l.id),
    ['backlog', 'active-sprint', 'gate-verification', 'shipped'],
  )
  assert.equal(KANBAN_LANES.find((l) => l.id === 'shipped').label, 'Shipped (main)')
})

test('every work package references a real epic, lane, and priority', () => {
  const epicIds = new Set(EPICS.map((e) => e.id))
  const laneIds = new Set(KANBAN_LANES.map((l) => l.id))
  const priorityIds = new Set(PRIORITY_LEVELS.map((p) => p.id))
  for (const wp of WORK_PACKAGES) {
    assert.ok(epicIds.has(wp.epicId), `${wp.id} references unknown epic ${wp.epicId}`)
    assert.ok(laneIds.has(wp.lane), `${wp.id} has unknown lane ${wp.lane}`)
    assert.ok(priorityIds.has(wp.priority), `${wp.id} has unknown priority ${wp.priority}`)
    assert.ok(wp.gate.length > 0 && wp.runner.length > 0 && wp.evidence.length > 0)
  }
})

test('priority matrix spans P0, P1, and P2', () => {
  const priorities = new Set(WORK_PACKAGES.map((wp) => wp.priority))
  assert.deepEqual([...priorities].sort(), ['P0', 'P1', 'P2'])
})

test('required work package content is present', () => {
  const serialization = JSON.stringify(WORK_PACKAGES)
  assert.match(serialization, /#32–#37/)
  assert.match(serialization, /WP-03/)
  assert.match(serialization, /WP-04/)
  assert.match(serialization, /G2/)
  assert.match(serialization, /#72–#79/)
  assert.match(serialization, /504 passing tests/)
  assert.match(serialization, /\[\[72,12,6\]\]/)
  assert.match(serialization, /SYS-021/)
})

test('filter by lane, priority, and epic', () => {
  const gate = filterWorkPackages(WORK_PACKAGES, { ...DEFAULT_MISSION_CONTROL_FILTERS, lane: 'gate-verification' })
  assert.ok(gate.length > 0)
  assert.ok(gate.every((wp) => wp.lane === 'gate-verification'))

  const p0 = filterWorkPackages(WORK_PACKAGES, { ...DEFAULT_MISSION_CONTROL_FILTERS, priority: 'P0' })
  assert.ok(p0.length > 0)
  assert.ok(p0.every((wp) => wp.priority === 'P0'))

  const epic = filterWorkPackages(WORK_PACKAGES, { ...DEFAULT_MISSION_CONTROL_FILTERS, epic: 'EPIC-QEC-2027' })
  assert.ok(epic.length > 0)
  assert.ok(epic.every((wp) => wp.epicId === 'EPIC-QEC-2027'))

  const combined = filterWorkPackages(WORK_PACKAGES, { lane: 'backlog', priority: 'P1', epic: 'EPIC-QEC-2027' })
  assert.deepEqual(combined.map((wp) => wp.id), ['WP-QEC-NEXUS'])

  assert.equal(filterWorkPackages(WORK_PACKAGES, DEFAULT_MISSION_CONTROL_FILTERS).length, WORK_PACKAGES.length)
})

test('workPackagesByLane partitions the full set', () => {
  const byLane = workPackagesByLane(WORK_PACKAGES)
  const total = Object.values(byLane).reduce((sum, list) => sum + list.length, 0)
  assert.equal(total, WORK_PACKAGES.length)
})

test('definition of done enforces the required gate sequence', () => {
  assert.equal(DEFINITION_OF_DONE.length, 6)
  assert.match(DEFINITION_OF_DONE[0].name, /Write-Ahead Lock/)
  assert.match(DEFINITION_OF_DONE[1].name, /Fail Before \/ Pass After/)
  assert.match(DEFINITION_OF_DONE[1].detail, /--accept/)
  assert.match(DEFINITION_OF_DONE[2].name, /Tool-Boundary Capability Check/)
  assert.match(DEFINITION_OF_DONE[3].name, /SYS-021 Operator Gate/)
  assert.match(DEFINITION_OF_DONE[4].name, /RFC 8785/)
  assert.match(DEFINITION_OF_DONE[4].name, /Ed25519 \+ ML-DSA-65/)
  assert.match(DEFINITION_OF_DONE[5].name, /Direct-to-main Verified Merge/)
})

test('snapshot mode notice is truthful about static mode and loopback', () => {
  assert.match(SNAPSHOT_MODE_NOTICE, /Public Snapshot Mode \(Static Deterministic Ledger\)/)
  assert.match(SNAPSHOT_MODE_NOTICE, /127\.0\.0\.1/)
  assert.match(SNAPSHOT_MODE_NOTICE, /HORUS daemon/)
})
