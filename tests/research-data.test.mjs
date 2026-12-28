import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  DEFAULT_RESEARCH_FILTERS,
  EVIDENCE_BADGES,
  HARDWARE_SUBSTRATES,
  PROGRAM_TRACKS,
  RESEARCH_PROGRAMS,
  countProgramsByStatus,
  filterResearchPrograms,
} from '../lib/research-data.ts'

const programIds = RESEARCH_PROGRAMS.map((p) => p.id)

test('all required campaigns and planned programs are present', () => {
  for (const id of [
    'pauli-weight-truncation-replication',
    'heron-r2-entanglement-qec-corpus',
    'nclm-deterministic-governance',
    'formal-corrections-nulls-ledger',
    'w8l1-bivariate-bicycle-qldpc',
    'quantinuum-nexus-qccd-validation',
    'bluequbit-multibackend-otoc',
    'rqc-vs-rcs-xeb-qpe',
    'federal-institutional-tracks-2027',
  ]) {
    assert.ok(programIds.includes(id), `missing program ${id}`)
  }
})

test('every badge, substrate, and track is from the closed vocabularies', () => {
  for (const program of RESEARCH_PROGRAMS) {
    for (const badge of program.badges) assert.ok(EVIDENCE_BADGES.includes(badge), `bad badge ${badge}`)
    for (const substrate of program.substrates) assert.ok(HARDWARE_SUBSTRATES.includes(substrate))
    for (const track of program.tracks) assert.ok(PROGRAM_TRACKS.includes(track))
    for (const hypothesis of program.hypotheses) {
      for (const badge of hypothesis.badges) assert.ok(EVIDENCE_BADGES.includes(badge))
    }
    for (const experiment of program.experiments) {
      for (const badge of experiment.badges) assert.ok(EVIDENCE_BADGES.includes(badge), `bad badge ${badge}`)
    }
  }
})

test('planned programs never claim HARDWARE_VALIDATED', () => {
  for (const program of RESEARCH_PROGRAMS.filter((p) => p.status === 'planned')) {
    assert.ok(!program.badges.includes('HARDWARE_VALIDATED'), `${program.id} claims hardware validation`)
    for (const experiment of program.experiments) {
      assert.ok(
        !experiment.badges.includes('HARDWARE_VALIDATED'),
        `${experiment.id} claims hardware validation while planned`,
      )
    }
  }
})

test('simulator-scoped records are badged SIMULATION, not hardware', () => {
  const aeterna = RESEARCH_PROGRAMS.find((p) => p.id === 'formal-corrections-nulls-ledger')
  const experiment = aeterna.experiments.find((e) => e.id === 'aeterna-porta-c000124')
  assert.ok(experiment.badges.includes('SIMULATION'))
  assert.ok(experiment.badges.includes('NULL_OR_CORRECTION'))
  assert.ok(!experiment.badges.includes('HARDWARE_VALIDATED'))
  assert.match(experiment.summary, /SIMULATOR_NULL_RESULT/)
  assert.match(experiment.summary, /v51\.843/)
})

test('required DOI anchors and cross-portal links are present', () => {
  const hrefs = RESEARCH_PROGRAMS.flatMap((p) => [
    ...p.links.map((l) => l.href),
    ...p.experiments.flatMap((e) => e.links.map((l) => l.href)),
  ])
  for (const doi of [
    '10.5281/zenodo.25501448',
    '10.5281/zenodo.25501458',
    '10.5281/zenodo.23983003',
    '10.5281/zenodo.24293756',
    '10.5281/zenodo.24287505',
    '10.5281/zenodo.24520738',
    '10.5281/zenodo.24525501',
  ]) {
    assert.ok(hrefs.includes(`https://doi.org/${doi}`), `missing DOI ${doi}`)
  }
  assert.ok(hrefs.includes('https://quantumagentlab.com/research/dark-port'))
  assert.ok(hrefs.includes('https://quantumagentlab.com/research/echo'))
})

test('headline metrics: 2570/2570, adverse DD delta, qLDPC campaign', () => {
  const serialization = JSON.stringify(RESEARCH_PROGRAMS)
  assert.match(serialization, /2570\/2570/)
  assert.match(serialization, /\+6\.4pp/)
  assert.match(serialization, /5e-5/)
  assert.match(serialization, /\[\[72,12,6\]\]/)
  assert.match(serialization, /smoke-bb-72/)
  assert.match(serialization, /R1–R15/)
})

test('the NCLM gate is shown as closed, with the score that keeps it closed', () => {
  const program = RESEARCH_PROGRAMS.find((p) => p.id === 'nclm-deterministic-governance')
  assert.match(program.hypotheses.find((h) => h.id === 'nclm-h1').verdict, /^NOT MET.*3\.51 bits\/byte/)
  const gate = program.experiments.find((e) => e.id === 'nclm-speaking-gate')
  assert.equal(gate.statusLabel, 'GATE CLOSED')
  assert.doesNotMatch(JSON.stringify(program), /30\/30/)
})

test('an experiment badged as hardware validated links its evidence', () => {
  for (const { experiments } of RESEARCH_PROGRAMS) {
    for (const { id, badges, links } of experiments) {
      if (badges.includes('HARDWARE_VALIDATED')) assert.ok(links.length > 0, `${id} links nothing`)
    }
  }
})

test('filter by status returns only matching programs', () => {
  const planned = filterResearchPrograms(RESEARCH_PROGRAMS, { ...DEFAULT_RESEARCH_FILTERS, status: 'planned' })
  assert.ok(planned.length >= 5)
  assert.ok(planned.every((p) => p.status === 'planned'))
  const completed = filterResearchPrograms(RESEARCH_PROGRAMS, { ...DEFAULT_RESEARCH_FILTERS, status: 'completed' })
  assert.ok(completed.every((p) => p.status === 'completed'))
})

test('filter by hardware substrate', () => {
  const bluequbit = filterResearchPrograms(RESEARCH_PROGRAMS, { ...DEFAULT_RESEARCH_FILTERS, substrate: 'BlueQubit' })
  assert.deepEqual(
    bluequbit.map((p) => p.id).sort(),
    ['bluequbit-multibackend-otoc', 'pauli-weight-truncation-replication'],
  )
  const qccd = filterResearchPrograms(RESEARCH_PROGRAMS, { ...DEFAULT_RESEARCH_FILTERS, substrate: 'Quantinuum QCCD' })
  assert.ok(qccd.some((p) => p.id === 'quantinuum-nexus-qccd-validation'))
  assert.ok(qccd.some((p) => p.id === 'w8l1-bivariate-bicycle-qldpc'))
})

test('filter by program track and combined filters', () => {
  const governance = filterResearchPrograms(RESEARCH_PROGRAMS, {
    ...DEFAULT_RESEARCH_FILTERS,
    track: 'Runtime & Governance',
  })
  assert.ok(governance.some((p) => p.id === 'nclm-deterministic-governance'))

  const combined = filterResearchPrograms(RESEARCH_PROGRAMS, {
    status: 'planned',
    substrate: 'Quantinuum QCCD',
    track: 'QEC & Memory',
  })
  assert.deepEqual(combined.map((p) => p.id).sort(), ['quantinuum-nexus-qccd-validation', 'w8l1-bivariate-bicycle-qldpc'])

  const none = filterResearchPrograms(RESEARCH_PROGRAMS, {
    status: 'completed',
    substrate: 'Quantinuum QCCD',
    track: 'Federal R&D Tracks',
  })
  assert.equal(none.length, 0)
})

test('default filters return everything and counts sum to total', () => {
  assert.equal(filterResearchPrograms(RESEARCH_PROGRAMS, DEFAULT_RESEARCH_FILTERS).length, RESEARCH_PROGRAMS.length)
  const counts = countProgramsByStatus(RESEARCH_PROGRAMS)
  assert.equal(counts.completed + counts.active + counts.planned, RESEARCH_PROGRAMS.length)
})
