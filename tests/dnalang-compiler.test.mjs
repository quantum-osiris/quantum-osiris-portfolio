import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { canonicalCircuit, compile, depth, toQasm3, UPSTREAM } from '../lib/dnalang/compile.ts'
import { DnaError } from '../lib/dnalang/parse.ts'
import { distribution, MAX_ACTIVE_QUBITS, sample } from '../lib/dnalang/simulate.ts'

const vectors = JSON.parse(readFileSync(new URL('./fixtures/dnalang-vectors.json', import.meta.url), 'utf8'))
const sha256 = (text) => createHash('sha256').update(text).digest('hex')

// Upstream appends the text of a Python exception to these; only the part before it is a contract.
const PYTHON_DETAIL = /^(.*(?:wrong argument count for '\w+'|domain error in '\w+'))(?:: .*)?$/s

// dnalang-core 0.4.0 crashes on this input instead of reporting its own "genome is empty" error.
const UPSTREAM_CRASH = {
  'organism T { genome { } }': ['max() iterable argument is empty', '1:1: genome is empty'],
}

function run(source) {
  let circuit
  try {
    circuit = compile(source)
  } catch (error) {
    if (!(error instanceof DnaError)) throw error
    return { error: error.message, stage: error.stage }
  }
  const out = {
    qubits: circuit.qubits,
    cbits: circuit.cbits,
    depth: depth(circuit),
    sha256: sha256(canonicalCircuit(circuit)),
    warnings: circuit.warnings,
  }
  try {
    out.qasm3_sha256 = sha256(toQasm3(circuit))
  } catch (error) {
    out.qasm3_error = error.message
  }
  return out
}

function assertSame(source, expect, label) {
  const actual = run(source)
  if (!expect.error) {
    if (expect.qasm3_error) {
      const { qasm3_error: mine, ...rest } = actual
      const { qasm3_error: theirs, ...expected } = expect
      assert.deepEqual(rest, expected, label)
      assert.ok(mine && theirs.startsWith(mine), `${label}\n${mine}\n${theirs}`)
      return
    }
    assert.deepEqual(actual, expect, label)
    return
  }
  assert.equal(actual.error, PYTHON_DETAIL.exec(expect.error)?.[1] ?? expect.error, label)
}

test('the vectors come from the compiler version the site names', () => {
  assert.equal(vectors.source.commit, UPSTREAM.commit)
  assert.equal(vectors.source.repository, UPSTREAM.repository)
})

test('every circuit program in dnalang-core compiles to the same circuit, hash and OpenQASM', () => {
  let circuits = 0
  for (const { path, source, expect } of vectors.corpus) {
    const actual = run(source)
    if (actual.stage === 'unsupported') continue
    assertSame(source, expect, path)
    circuits += 1
  }
  assert.ok(circuits >= 143, `only ${circuits} of ${vectors.corpus.length} programs were compared`)
})

test('rule and regulator genes are refused, not silently dropped', () => {
  const refused = vectors.corpus.filter(({ source }) => run(source).stage === 'unsupported')
  for (const { source } of refused) assert.match(source, /condition|trigger|gene\s+\w+\s*\{/i)
  assert.equal(
    run('organism R { gene r { condition: "1#", action: "(emit a)" } gene g() on q { helix q; } genome { g() @ [0]; } }').stage,
    'unsupported',
  )
})

test('numbers, durations, warnings and error messages match dnalang-core', () => {
  const failures = []
  for (const { kind, source, expect } of vectors.cases) {
    if (UPSTREAM_CRASH[source]) {
      assert.deepEqual([expect.error, run(source).error], UPSTREAM_CRASH[source])
      continue
    }
    try {
      assertSame(source, expect, `${kind}: ${source}`)
    } catch (error) {
      failures.push(error.message)
    }
  }
  assert.equal(failures.length, 0, failures.join('\n\n'))
})

test('the simulator agrees with the research library reference distributions', () => {
  let compared = 0
  for (const { path, source, distribution: reference } of vectors.corpus) {
    if (!reference) continue
    const circuit = compile(source)
    // References are indexed by qubit; put each classical bit back on the qubit it came from.
    const qubitOf = circuit.ops.filter((op) => op.name === 'measure').map((op) => op.qubits[0])
    const actual = {}
    for (const { bits, probability } of distribution(circuit)) {
      const byQubit = Array(circuit.qubits).fill('0')
      qubitOf.forEach((q, cbit) => (byQubit[q] = bits[bits.length - 1 - cbit]))
      actual[byQubit.reverse().join('')] = probability
    }
    for (const key of new Set([...Object.keys(actual), ...Object.keys(reference)])) {
      const gap = Math.abs((actual[key] ?? 0) - (reference[key] ?? 0))
      assert.ok(gap < 1e-9, `${path} ${key}: ${actual[key]} against ${reference[key]}`)
    }
    compared += 1
  }
  assert.ok(compared >= 120, `only ${compared} distributions were compared`)
})

const program = (body, ports = 'a, b', at = '0, 1') =>
  `organism T { gene g() on ${ports} { ${body} } genome { g() @ [${at}]; } }`
const probabilities = (source) => Object.fromEntries(distribution(compile(source)).map((o) => [o.bits, o.probability]))

test('mid-circuit measurement collapses the state', () => {
  // Measuring one half of a Bell pair, then flipping it, leaves the two halves opposite.
  const flipped = probabilities(program('helix a; bond a, b; cleave a -> m; x a; cleave a -> n; cleave b -> p;'))
  assert.deepEqual(flipped, { '010': 0.5, '101': 0.5 })
  // Without the measurement H H is the identity; with it, the result is a coin flip.
  assert.deepEqual(probabilities(program('helix a; helix a; cleave a -> m;', 'a', '0')), { 0: 1 })
  assert.deepEqual(probabilities(program('helix a; cleave a -> m; helix a; cleave a -> n;', 'a', '0')), {
    '00': 0.25, '01': 0.25, '10': 0.25, '11': 0.25,
  })
})

test('distant qubit numbers cost nothing, but too many active qubits are refused', () => {
  assert.deepEqual(probabilities(program('x a; bond a, b; cleave a -> m; cleave b -> n;', 'a, b', '3, 155')), { 11: 1 })
  const ports = Array.from({ length: MAX_ACTIVE_QUBITS + 1 }, (_, i) => `q${i}`)
  const wide = program(ports.map((p) => `helix ${p};`).join(' '), ports.join(', '), ports.map((_, i) => i).join(', '))
  assert.throws(() => distribution(compile(wide)), /uses 13 qubits/)
})

test('sampling is seeded, complete and close to the exact distribution', () => {
  const bell = distribution(compile(program('helix a; bond a, b; cleave a -> m; cleave b -> n;')))
  const counts = sample(bell, 4096, 7)
  assert.deepEqual(counts, sample(bell, 4096, 7))
  assert.notDeepEqual(counts, sample(bell, 4096, 8))
  assert.equal(counts.reduce((sum, c) => sum + c.count, 0), 4096)
  assert.deepEqual(counts.map((c) => c.bits), ['00', '11'])
  assert.ok(Math.abs(counts[0].count - 2048) < 4 * 32, String(counts[0].count))
})
