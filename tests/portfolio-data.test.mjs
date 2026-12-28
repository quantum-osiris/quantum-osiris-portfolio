import assert from 'node:assert/strict'
import { test } from 'node:test'

import { assessEvidence } from '../lib/mission/evidence.ts'
import {
  CANONICAL_REPO_MAP,
  COMPILER_PIPELINE_STAGES,
  FORENSIC_AUDITS,
  GOVERNANCE_PIPELINE,
  HERON_CAMPAIGNS,
  OSIRIS_V530_DATASET,
  QUANTUM_BACKENDS,
  RUNTIME_PILLARS,
  SYSTEMS_RESEARCH_TRACKS,
  ZENODO_DEPOSITS,
  summarizePortfolioKpis,
} from '../lib/portfolio-data.ts'

test('processor inventory keeps 156Q Heron r2 distinct from 133Q Heron r1 ibm_torino', () => {
  const byId = new Map(QUANTUM_BACKENDS.map((b) => [b.id, b]))
  for (const heronR2 of ['ibm_fez', 'ibm_marrakesh', 'ibm_kingston']) {
    const spec = byId.get(heronR2)
    assert.ok(spec, `missing backend ${heronR2}`)
    assert.equal(spec.qubits, 156)
    assert.equal(spec.revision, 'Heron r2')
  }
  const torino = byId.get('ibm_torino')
  assert.ok(torino)
  assert.equal(torino.qubits, 133)
  assert.equal(torino.revision, 'Heron r1')
})

test('featured Heron r2 campaigns match exact shot counts, suppressions, and un-doctored verdicts', () => {
  const byId = new Map(HERON_CAMPAIGNS.map((c) => [c.id, c]))

  const qec = byId.get('osiris-qec-001')
  assert.equal(qec.shots, 393_216)
  assert.equal(qec.doi, '10.5281/zenodo.24293756')
  assert.equal(qec.verdict, 'PARTIAL')
  assert.match(qec.headlineMetric, /3\.75×.*8\.69×/)

  const hp004 = byId.get('osiris-hp-004')
  assert.equal(hp004.shots, 585_728)
  assert.equal(hp004.doi, '10.5281/zenodo.24486953')
  assert.deepEqual(hp004.backends, ['ibm_marrakesh', 'ibm_fez'])

  const stag = byId.get('heron-stag-xy8')
  assert.equal(stag.shots, 663_552)
  assert.equal(stag.doi, '10.5281/zenodo.23967473')

  const tmap = byId.get('tesseract-map-02')
  assert.equal(tmap.shots, 184_320)
  assert.equal(tmap.doi, '10.5281/zenodo.24406426')
  assert.match(tmap.headlineMetric, /163 → 39/)

  const kpis = summarizePortfolioKpis()
  assert.equal(kpis.featuredHeronShots, 393_216 + 585_728 + 663_552 + 184_320)
})

test('OSIRIS v5.3.0 dataset entry preserves exact E4 (72 circuits, 73,728 shots) and E3 attribution', () => {
  assert.equal(OSIRIS_V530_DATASET.doi, '10.5281/zenodo.23983003')
  const e4 = OSIRIS_V530_DATASET.experiments.find((e) => e.id === 'v530-e4')
  const e3 = OSIRIS_V530_DATASET.experiments.find((e) => e.id === 'v530-e3')
  const zz = OSIRIS_V530_DATASET.experiments.find((e) => e.id === 'v530-zz-ramsey')

  assert.equal(e4.backend, 'ibm_marrakesh')
  assert.equal(e4.isaCircuits, 72)
  assert.equal(e4.shots, 73_728)

  assert.equal(e3.backend, 'ibm_fez')
  assert.equal(e3.isaCircuits, 81)
  assert.equal(e3.shots, 82_944)

  // v5.3.1 (Zenodo 23986321) withdrew the 3.170 kHz coupling and the claim that E4 falsified H1.
  assert.equal(zz.verdict, 'SCOPED_NULL')
  assert.match(zz.resultSummary, /withdrawn in v5\.3\.1/)
  assert.match(e4.resultSummary, /withdrawn in v5\.3\.1/)
})

test('every Zenodo DOI and SHA-256 digest in the portfolio catalog is well-formed and admissible', () => {
  const requiredDois = [
    '10.5281/zenodo.23983003', // v5.3.0
    '10.5281/zenodo.23237123', // v4.5.0
    '10.5281/zenodo.23257201', // v4.5.3
    '10.5281/zenodo.24293756', // QEC-001
    '10.5281/zenodo.24486953', // HP-004 v2.1
    '10.5281/zenodo.23967473', // Staggered XY8
    '10.5281/zenodo.24406426', // TESSERACT-MAP-02
    '10.5281/zenodo.24486962', // BitArray 59-job audit
  ]
  const indexedDois = new Set(ZENODO_DEPOSITS.map((d) => d.doi))
  for (const doi of requiredDois) {
    assert.ok(indexedDois.has(doi), `missing required Zenodo DOI ${doi}`)
  }

  for (const deposit of ZENODO_DEPOSITS) {
    assert.match(deposit.doi, /^10\.5281\/zenodo\.\d+$/)
    assert.equal(deposit.doiUrl, `https://doi.org/${deposit.doi}`)
    assert.equal(assessEvidence({ kind: 'url', ref: deposit.doiUrl }).admissible, true)
    if (deposit.sha256) {
      assert.equal(assessEvidence({ kind: 'sha256', ref: deposit.sha256 }).admissible, true)
    }
  }

  const allDigests = [
    ...HERON_CAMPAIGNS.flatMap((c) => c.digests),
    ...OSIRIS_V530_DATASET.digests,
    ...FORENSIC_AUDITS.flatMap((a) => a.digests),
  ]
  assert.ok(allDigests.length >= 14)
  for (const d of allDigests) {
    assert.equal(assessEvidence({ kind: 'sha256', ref: d.sha256 }).admissible, true, `invalid sha256 on ${d.label}`)
  }
})

test('scoped nulls, L0-L8 governance, runtime pillars, repo map, and systems tracks cover required anchors', () => {
  const aeterna = FORENSIC_AUDITS.find((a) => a.id === 'aeterna-porta-audit')
  assert.ok(aeterna)
  assert.match(aeterna.code, /C-000124/)
  assert.equal(aeterna.verdict, 'FALSIFIED_QUARANTINED')

  const bitArray = FORENSIC_AUDITS.find((a) => a.id === 'bitarray-50-payload-audit')
  assert.ok(bitArray)
  assert.equal(bitArray.shotsInspected, 624_640)
  assert.match(bitArray.recoveredOrScopedOutcome, /93\.03%/)
  assert.match(bitArray.recoveredOrScopedOutcome, /0\.6650/)

  assert.deepEqual(
    GOVERNANCE_PIPELINE.map((g) => g.stage),
    ['L0', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'],
  )
  assert.equal(GOVERNANCE_PIPELINE[3].controlId, 'SYS-024')
  assert.equal(GOVERNANCE_PIPELINE[5].controlId, 'SYS-025')

  assert.equal(RUNTIME_PILLARS.length, 4)
  const nclm = RUNTIME_PILLARS.find((p) => p.id === 'nclm-speaking-gate')
  assert.ok(nclm)
  assert.match(nclm.subtitle, /≤ 2\.0 bpb/)

  const compilerTargets = COMPILER_PIPELINE_STAGES.map((s) => s.targets).join(' ')
  for (const target of ['OpenQASM 3.0', 'Qiskit', 'TKET', 'Guppy / Selene', 'Ed25519', 'ML-DSA-65', 'SLH-DSA']) {
    assert.ok(compilerTargets.includes(target), `missing compiler/envelope target ${target}`)
  }

  const canonicalCli = CANONICAL_REPO_MAP.filter((r) => r.slug.endsWith('/osiris-cli') && r.role === 'CANONICAL')
  assert.equal(canonicalCli.length, 1)
  assert.equal(canonicalCli[0].slug, 'quantum-osiris/osiris-cli')

  const entityTrack = SYSTEMS_RESEARCH_TRACKS.find((t) => t.id === 'entity-standards')
  assert.ok(entityTrack)
  assert.match(entityTrack.identifier, /CAGE 9HUP5/)
  assert.match(entityTrack.identifier, /CSEP/)
})
