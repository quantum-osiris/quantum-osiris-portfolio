import { test } from 'node:test'
import assert from 'node:assert/strict'

import { isConnected, QUBIT_COUNT } from '../lib/chip.ts'
import { CORRECTIONS, SITE_CORRECTIONS } from '../lib/corrections.ts'
import { MAPPED_RESULTS, RESULTS, VERDICTS, findResult } from '../lib/results.ts'

const DATE = /^2026-\d{2}-\d{2}$/
const SOURCE = /^https:\/\/(doi\.org\/10\.5281\/zenodo\.\d{8}|github\.com\/(quantum-osiris|devinphillipdavis)\/)/

test('every result has a unique address, a date, a known verdict and its limits', () => {
  assert.equal(new Set(RESULTS.map(({ slug }) => slug)).size, RESULTS.length)
  for (const result of RESULTS) {
    assert.match(result.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.match(result.date, DATE, result.slug)
    assert.ok(result.verdict in VERDICTS, result.slug)
    for (const field of ['title', 'question', 'finding', 'limits', 'machine']) {
      assert.ok(result[field].trim().length > 0, `${result.slug} has no ${field}`)
    }
    assert.equal(findResult(result.slug), result)
  }
  assert.equal(findResult('no-such-result'), undefined)
})

test('results are listed newest first', () => {
  const dates = RESULTS.map(({ date }) => date)
  assert.deepEqual(dates, [...dates].sort().reverse())
})

test('nulls and refuted predictions stay in the ledger', () => {
  for (const verdict of Object.keys(VERDICTS)) {
    assert.ok(RESULTS.some((result) => result.verdict === verdict), `no ${verdict} result is listed`)
  }
})

test('every result links a public record', () => {
  for (const { slug, sources } of RESULTS) {
    assert.ok(sources.length > 0, `${slug} has no source`)
    for (const { label, href } of sources) assert.match(href, SOURCE, `${slug}: ${label}`)
  }
})

test('chip maps show real qubits in connected patches', () => {
  assert.ok(MAPPED_RESULTS.length > 0)
  for (const { slug, placements } of MAPPED_RESULTS) {
    for (const { device, patches, marked } of placements) {
      const qubits = patches.flat()
      assert.equal(new Set(qubits).size, qubits.length, `${slug} on ${device} repeats a qubit`)
      assert.ok(qubits.every((qubit) => Number.isInteger(qubit) && qubit >= 0 && qubit < QUBIT_COUNT), slug)
      for (const patch of patches) assert.ok(isConnected(patch), `${slug} on ${device}: ${patch} is not connected`)
      if (marked) assert.ok(qubits.includes(marked.qubit), `${slug} marks a qubit it did not use`)
    }
  }
})

test('charted values sit inside their own intervals', () => {
  for (const { slug, comparison } of RESULTS) {
    for (const { label, value, low, high } of comparison?.rows ?? []) {
      assert.ok(Number.isFinite(value), `${slug}: ${label}`)
      assert.equal(low === undefined, high === undefined, `${slug}: ${label} has half an interval`)
      if (low !== undefined) assert.ok(low <= value && value <= high, `${slug}: ${label}`)
    }
  }
})

test('every correction says what was claimed, what is true now and why', () => {
  assert.equal(new Set(CORRECTIONS.map(({ slug }) => slug)).size, CORRECTIONS.length)
  for (const { slug, date, claimed, now, why, correction } of CORRECTIONS) {
    assert.match(date, DATE, slug)
    for (const text of [claimed, now, why]) assert.ok(text.trim().length > 0, slug)
    assert.match(correction?.href ?? '', SOURCE, slug)
  }
  for (const { date, said, now } of SITE_CORRECTIONS) {
    assert.match(date, DATE, said)
    assert.ok(now.trim().length > 0, said)
  }
})
