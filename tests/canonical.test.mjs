import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'

import { canonicalize, chainHash, GENESIS_HASH, sha256Digest } from '../lib/mission/canonical.ts'

const nodeSha256 = (text) => `sha256:${createHash('sha256').update(text, 'utf8').digest('hex')}`

test('keys are sorted at every level and no whitespace is written', () => {
  const value = { b: 1, a: { z: [3, { y: true, x: null }], c: 'text' } }
  assert.equal(canonicalize(value), '{"a":{"c":"text","z":[3,{"x":null,"y":true}]},"b":1}')
})

test('the same record gives the same text whatever order its fields were written in', () => {
  assert.equal(canonicalize({ seq: 1, at: 'x', detail: '' }), canonicalize({ detail: '', at: 'x', seq: 1 }))
})

test('anything without one exact byte form is refused', () => {
  const refused = [
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    2 ** 53,
    undefined,
    () => 1,
    10n,
    new Date(0),
    new Map(),
    [1, , 3],
    { a: undefined },
    { 'caf\u00e9': 1 },
    'bidi-\u202e-spoof',
    '\u2066isolated\u2069',
    '\u200frtl',
  ]
  for (const value of refused) {
    assert.throws(() => canonicalize(value), { name: 'CanonicalizationError' })
    assert.throws(() => canonicalize({ nested: [value] }), { name: 'CanonicalizationError' })
  }
})

test('negative zero is written as zero', () => {
  assert.equal(canonicalize(-0), '0')
  assert.equal(canonicalize([0, -0, -7]), '[0,0,-7]')
})

test('text is kept as UTF-8, with quotes and control characters escaped', () => {
  assert.equal(canonicalize('caf\u00e9 \u{1F680}'), '"caf\u00e9 \u{1F680}"')
  assert.equal(canonicalize('a"b\\c\nd\u0001'), '"a\\"b\\\\c\\nd\\u0001"')
})

test('SHA-256 matches the published vectors and node:crypto', async () => {
  assert.equal(await sha256Digest('abc'), 'sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  assert.equal(await sha256Digest(''), 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')

  for (const text of ['caf\u00e9', '\u{1F680} launch', 'x'.repeat(1000), '{"a":1}sha256:00']) {
    assert.equal(await sha256Digest(text), nodeSha256(text))
  }
})

test('a chain hash is SHA-256 of the canonical entry followed by the previous hash', async () => {
  const body = { seq: 1, detail: 'caf\u00e9', previous_chain_hash: GENESIS_HASH }
  const expected = nodeSha256(`{"detail":"caf\u00e9","previous_chain_hash":"${GENESIS_HASH}","seq":1}${GENESIS_HASH}`)
  assert.equal(await chainHash(body, GENESIS_HASH), expected)
  assert.match(GENESIS_HASH, /^sha256:0{64}$/)
})
