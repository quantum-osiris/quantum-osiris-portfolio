import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

import { EXAMPLES } from '../lib/dnalang/examples.ts'
import { describeFailure, MAX_SOURCE_BYTES, runProgram } from '../lib/dnalang/run.ts'
import { canonicalize } from '../lib/mission/canonical.ts'

const example = (id) => EXAMPLES.find((entry) => entry.id === id).source
const run = (id, extra = {}) => runProgram({ source: example(id), shots: 1000, seed: 7, ...extra })

test('the Bell example gives only 00 and 11, and the counts add up to the shots', async () => {
  const { outcomes, receipt, diagram } = await run('bell')
  assert.deepEqual(outcomes.map((row) => row.bits).sort(), ['00', '11'])
  assert.equal(outcomes.reduce((sum, row) => sum + row.count, 0), 1000)
  assert.equal(receipt.execution_class, 'CLASSICAL_SIMULATOR')
  assert.deepEqual(diagram.qubits, [0, 1])
})

test('the descriptions beside the examples are true', async () => {
  const ghz = await run('ghz')
  assert.equal(ghz.outcomes.length, 8)
  for (const { bits, probability } of ghz.outcomes) {
    assert.equal([...bits].filter((bit) => bit === '1').length % 2, 0, bits)
    assert.ok(Math.abs(probability - 1 / 8) < 1e-9)
  }
  assert.deepEqual((await run('staggered')).outcomes.map((row) => row.bits), ['0000'])
  await assert.rejects(run('missing-unit'), (error) => {
    const { title, message } = describeFailure(error)
    assert.match(message, /Line 5, column \d+/)
    assert.doesNotMatch(title, /failed/)
    return true
  })
  const fixed = await runProgram({ source: example('missing-unit').replace('wait(16)', 'wait(16us)'), shots: 10, seed: 1 })
  assert.equal(fixed.outcomes[0].bits, '0')
})

test('the same program, shots and seed give the same receipt, and a new seed does not', async () => {
  const [first, again, other] = await Promise.all([run('bell'), run('bell'), run('bell', { seed: 8 })])
  assert.deepEqual(first.receipt, again.receipt)
  assert.notEqual(first.receipt.receipt_sha256, other.receipt.receipt_sha256)
})

test('a receipt can be checked with nothing but SHA-256 over its sorted fields', async () => {
  const { receipt } = await run('bell')
  const { receipt_sha256: claimed, ...body } = receipt
  assert.equal(claimed, `sha256:${createHash('sha256').update(canonicalize(body)).digest('hex')}`)
  assert.equal(receipt.source_sha256, `sha256:${createHash('sha256').update(example('bell')).digest('hex')}`)
  body.counts['00'] += 1
  assert.notEqual(claimed, `sha256:${createHash('sha256').update(canonicalize(body)).digest('hex')}`)
})

test('limits are refused with a reason', async () => {
  await assert.rejects(runProgram({ source: ' '.repeat(MAX_SOURCE_BYTES + 1), shots: 1, seed: 0 }), /64 KB/)
  await assert.rejects(run('bell', { shots: 0 }), /Shots/)
  await assert.rejects(run('bell', { shots: 1e9 }), /Shots/)
  await assert.rejects(run('bell', { seed: -1 }), /seed/)
})

test('too many qubits still compiles, without a simulation or a receipt', async () => {
  const ports = Array.from({ length: 13 }, (_, index) => `q${index}`)
  const source = `organism Wide { gene all() on ${ports.join(', ')} { ${ports.map((q) => `helix ${q}; cleave ${q} -> c${q};`).join(' ')} } genome { all() @ [${ports.map((_, i) => i).join(', ')}]; } }`
  const result = await runProgram({ source, shots: 10, seed: 0 })
  assert.match(result.qasm, /OPENQASM 3\.0/)
  assert.match(result.simulationProblem, /13 qubits/)
  assert.equal(result.receipt, null)
})
