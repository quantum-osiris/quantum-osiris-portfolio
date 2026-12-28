import assert from 'node:assert/strict'
import { test } from 'node:test'

import { PERSONAS, REPO_CATALOG, repoKey } from '../lib/oss/catalog.ts'
import { deriveCiState, gateMilestone, headlineTier } from '../lib/oss/evidence-gate.ts'
import { readFeed } from '../lib/oss/feed-order.ts'
import { buildRepoViews, describeLicense } from '../lib/oss/view-model.ts'

const doiClaim = { label: 'x', declared: 'VERIFIED', execution: null, anchor: { kind: 'doi', ref: '10.5281/zenodo.24293756' } }

test('VERIFIED survives only with an immutable anchor and passing CI', () => {
  assert.equal(gateMilestone(doiClaim, 'pass').effective, 'VERIFIED')
  for (const ci of ['fail', 'skipped', 'running', 'none', 'unknown']) {
    const gated = gateMilestone(doiClaim, ci)
    assert.equal(gated.effective, 'AUDIT-REPORTED', ci)
    assert.ok(gated.downgradeReason)
  }
})

test('a pinned commit is not immutable proof and a missing anchor falls to CLAIMED', () => {
  const commit = { ...doiClaim, anchor: { kind: 'commit', ref: 'c6ffe6a' } }
  assert.equal(gateMilestone(commit, 'pass').effective, 'AUDIT-REPORTED')
  assert.equal(gateMilestone({ ...doiClaim, anchor: null }, 'pass').effective, 'CLAIMED')
  assert.equal(gateMilestone({ ...doiClaim, declared: 'AUDIT-REPORTED', anchor: { kind: 'doi', ref: 'not-a-doi' } }, 'pass').effective, 'CLAIMED')
})

test('PHYSICAL_QPU without a dataset DOI is capped at CLAIMED; TODO is never raised', () => {
  const qpu = { ...doiClaim, execution: 'PHYSICAL_QPU', anchor: { kind: 'sha256', ref: 'a'.repeat(64) } }
  assert.equal(gateMilestone(qpu, 'pass').effective, 'CLAIMED')
  assert.equal(gateMilestone({ ...qpu, declared: 'TODO', anchor: null }, 'pass').effective, 'TODO')
  assert.equal(gateMilestone({ ...qpu, anchor: doiClaim.anchor }, 'pass').effective, 'VERIFIED')
})

test('CI state: skipped, neutral and cancelled never count as pass', () => {
  const done = (conclusion) => ({ status: 'COMPLETED', conclusion })
  assert.equal(deriveCiState(null), 'unknown')
  assert.equal(deriveCiState([]), 'none')
  assert.equal(deriveCiState([done('SUCCESS'), done('SUCCESS')]), 'pass')
  assert.equal(deriveCiState([done('SUCCESS'), done('SKIPPED')]), 'skipped')
  assert.equal(deriveCiState([done('NEUTRAL')]), 'skipped')
  assert.equal(deriveCiState([done('CANCELLED')]), 'skipped')
  assert.equal(deriveCiState([done('SUCCESS'), done('FAILURE')]), 'fail')
  assert.equal(deriveCiState([done('SUCCESS'), { status: 'IN_PROGRESS', conclusion: null }]), 'running')
})

test('catalog covers the four personas, has unique repos, and every PHYSICAL_QPU success claim carries a DOI', () => {
  const keys = REPO_CATALOG.map((repo) => repoKey(repo.owner, repo.name))
  assert.equal(new Set(keys).size, keys.length)
  for (const persona of PERSONAS) assert.ok(REPO_CATALOG.some((repo) => repo.persona === persona.id), persona.id)
  for (const repo of REPO_CATALOG) {
    for (const milestone of repo.milestones) {
      if (milestone.execution === 'PHYSICAL_QPU' && milestone.declared !== 'TODO') {
        assert.equal(milestone.anchor?.kind, 'doi', milestone.label)
      }
      assert.equal(gateMilestone(milestone, 'pass').effective, milestone.declared, `${repo.name}: ${milestone.label} overclaims`)
    }
  }
})

test('offline feed keeps every catalog entry and implies no live status', () => {
  const views = buildRepoViews({ source: 'unavailable', fetchedAt: '', reason: 'x', ownerPublicCount: null, detailed: false, repos: [] })
  assert.equal(views.length, REPO_CATALOG.length)
  for (const view of views) {
    assert.equal(view.ci, 'unknown')
    assert.equal(view.presence, 'catalog-only')
    assert.equal(view.goodFirstIssues, null)
    assert.ok(view.milestones.every((m) => m.effective !== 'VERIFIED'))
  }
})

test('unmapped live repos are surfaced, not hidden', () => {
  const live = {
    owner: 'quantum-osiris', name: 'brand-new', url: 'https://github.com/quantum-osiris/brand-new', description: null,
    archived: false, fork: false, licenseSpdx: 'NOASSERTION', licenseName: null, releaseTag: null, releaseUrl: null,
    goodFirstIssues: 0, ci: 'pass', ciUrl: null, defaultBranch: 'main', pushedAt: null,
  }
  const views = buildRepoViews({ source: 'graphql', fetchedAt: '', reason: null, ownerPublicCount: 1, detailed: true, repos: [live] })
  const added = views.find((view) => view.name === 'brand-new')
  assert.equal(added.persona, 'unclassified')
  assert.equal(added.license.label, 'Dual / custom')
  assert.equal(views.find((view) => view.name === 'osiris-cli').presence, 'missing')
  assert.equal(describeLicense(null, null, true).tone, 'missing')
})

test('headline tier ignores TODO unless nothing has shipped', () => {
  const gated = (effective) => ({ effective })
  assert.equal(headlineTier([gated('TODO'), gated('AUDIT-REPORTED')]), 'AUDIT-REPORTED')
  assert.equal(headlineTier([gated('TODO')]), 'TODO')
  assert.equal(headlineTier([]), null)
})

test('a rejected token falls back to public data, and only a double failure is unavailable', async () => {
  const feed = (source) => ({ source, fetchedAt: '', reason: null, ownerPublicCount: 1, detailed: source === 'graphql', repos: [] })
  const read = async (token, withToken, withoutToken) => {
    const errors = []
    const result = await readFeed({ token, withToken, withoutToken, onError: (error) => errors.push(error.message) })
    return [result.source, errors]
  }
  const fail = (message) => async () => { throw new Error(message) }

  assert.deepEqual(await read('t', async () => feed('graphql'), fail('unused')), ['graphql', []])
  assert.deepEqual(await read('t', fail('401'), async () => feed('rest')), ['rest', ['401']])
  assert.deepEqual(await read('', fail('unused'), async () => feed('rest')), ['rest', []])
  assert.deepEqual(await read('t', fail('401'), fail('403')), ['unavailable', ['401', '403']])
})
