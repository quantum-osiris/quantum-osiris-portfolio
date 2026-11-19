import assert from 'node:assert/strict'
import { test } from 'node:test'

import { assessEvidence, normalizeEvidenceRef, untrustedSourceFor } from '../lib/mission/evidence.ts'
import { parseIdeBaseUrl } from '../lib/mission/ide.ts'

test('each kind of reference is checked and stored in one form', () => {
  assert.deepEqual(normalizeEvidenceRef('commit', ' 5DE6CA4 '), { ok: true, ref: '5de6ca4' })
  assert.deepEqual(normalizeEvidenceRef('commit', '5de6ca46cf51b2b814bd8e3bf4ea95a6d070e6f8'), {
    ok: true,
    ref: '5de6ca46cf51b2b814bd8e3bf4ea95a6d070e6f8',
  })
  assert.deepEqual(normalizeEvidenceRef('sha256', 'A'.repeat(64)), { ok: true, ref: `sha256:${'a'.repeat(64)}` })
  assert.deepEqual(normalizeEvidenceRef('sha256', `SHA256:${'b'.repeat(64)}`), {
    ok: true,
    ref: `sha256:${'b'.repeat(64)}`,
  })
  assert.deepEqual(normalizeEvidenceRef('url', 'https://github.com/quantum-osiris/osiris-cli'), {
    ok: true,
    ref: 'https://github.com/quantum-osiris/osiris-cli',
  })
  assert.deepEqual(normalizeEvidenceRef('file', ' test-runs/s15.log '), { ok: true, ref: 'test-runs/s15.log' })
  assert.deepEqual(normalizeEvidenceRef('receipt', 'r-1a2b'), { ok: true, ref: 'r-1a2b' })
})

test('malformed references are refused with a reason', () => {
  const refused = [
    ['commit', 'abc12'],
    ['commit', 'not-a-commit'],
    ['commit', 'a'.repeat(41)],
    ['sha256', 'a'.repeat(63)],
    ['sha256', 'g'.repeat(64)],
    ['url', 'github.com/quantum-osiris'],
    ['file', ''],
    ['file', '   '],
    ['file', 'a\nb'],
    ['receipt', 'x'.repeat(501)],
    ['note', 'looked fine'],
  ]
  for (const [kind, ref] of refused) {
    const result = normalizeEvidenceRef(kind, ref)
    assert.equal(result.ok, false, `${kind}: ${JSON.stringify(ref)}`)
    assert.ok(result.reason.length > 0)
  }
})

test('a link must be http or https and carry no credentials', () => {
  for (const ref of [
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'file:///etc/passwd',
    'ftp://192.168.80.1/',
    'https://user:secret@example.com/log',
  ]) {
    assert.equal(normalizeEvidenceRef('url', ref).ok, false, ref)
    assert.equal(assessEvidence({ kind: 'url', ref }).admissible, false, ref)
  }
})

test('output of /api/pqa/verify is never admissible, however the reference is written', () => {
  const disguised = [
    ['url', 'http://localhost:3000/api/pqa/verify'],
    ['url', 'https://ide.example/api/pqa/verify?experiment_id=abc'],
    ['url', 'http://localhost:3000/API/PQA/Verify'],
    ['url', 'http://localhost:3000/api/pqa/%76erify'],
    ['url', 'http://localhost:3000/api/pqa/%2576erify'],
    ['url', 'http://localhost:3000/api//pqa///verify'],
    ['url', 'http://localhost:3000/api/pqa/./verify'],
    ['url', 'http://localhost:3000/api/pqa/submit/../verify'],
    ['file', 'POST /api/pqa/verify -> verified: true'],
    ['file', 'logs\\api\\pqa\\verify.json'],
    ['file', '/api/pqa/x/../verify'],
    ['receipt', 'response from %2Fapi%2Fpqa%2Fverify'],
  ]
  for (const [kind, ref] of disguised) {
    const verdict = assessEvidence({ kind, ref })
    assert.equal(verdict.admissible, false, ref)
    assert.match(verdict.reason, /F-30/, ref)
    assert.equal(untrustedSourceFor(ref)?.id, 'F-30', ref)
  }
})

test('ordinary references are admissible', () => {
  const ordinary = [
    ['url', 'https://github.com/quantum-osiris/osiris-cli/pull/12'],
    ['url', 'http://localhost:3000/api/osiris/plan'],
    ['commit', 'eae1198d'],
    ['file', 'test-runs/s15-quantum-ide-node-tests.log'],
    ['receipt', 'r-1a2b'],
    ['sha256', 'c'.repeat(64)],
  ]
  for (const [kind, ref] of ordinary) {
    assert.deepEqual(assessEvidence({ kind, ref }), { admissible: true }, ref)
  }
})

test('the IDE address must be a plain http or https origin', () => {
  assert.deepEqual(parseIdeBaseUrl(' http://localhost:3000/ '), { ok: true, url: 'http://localhost:3000' })
  assert.deepEqual(parseIdeBaseUrl('https://ide.example/app/'), { ok: true, url: 'https://ide.example/app' })

  for (const address of [
    '',
    'localhost:3000',
    'javascript:alert(1)',
    'file:///C:/ide',
    'http://user:pw@localhost:3000',
    'http://localhost:3000/?next=x',
    'http://localhost:3000/#top',
  ]) {
    assert.equal(parseIdeBaseUrl(address).ok, false, address)
  }
})
