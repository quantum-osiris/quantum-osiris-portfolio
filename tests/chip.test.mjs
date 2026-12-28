import { test } from 'node:test'
import assert from 'node:assert/strict'

import { COUPLERS, QUBIT_COUNT, SITES, couplersWithin, isConnected } from '../lib/chip.ts'

test('the lattice has the published size and shape of a Heron r2 chip', () => {
  assert.equal(SITES.length, QUBIT_COUNT)
  assert.equal(new Set(SITES.map(({ x, y }) => `${x},${y}`)).size, QUBIT_COUNT, 'two qubits share a position')
  assert.equal(COUPLERS.length, 176)
  assert.equal(new Set(COUPLERS.map(String)).size, COUPLERS.length)
})

test('every coupler joins neighbours and no qubit has more than three', () => {
  const degree = new Array(QUBIT_COUNT).fill(0)
  for (const [a, b] of COUPLERS) {
    assert.ok(a < b && b < QUBIT_COUNT, `bad coupler ${a}-${b}`)
    assert.equal(Math.abs(SITES[a].x - SITES[b].x) + Math.abs(SITES[a].y - SITES[b].y), 1, `${a}-${b} is not a neighbour pair`)
    degree[a] += 1
    degree[b] += 1
  }
  assert.ok(degree.every((count) => count >= 1 && count <= 3))
  assert.ok(isConnected(SITES.map(({ qubit }) => qubit)))
})

test('connectivity tells a path from two separate patches', () => {
  assert.deepEqual(couplersWithin([0, 1, 2]), [[0, 1], [1, 2]])
  assert.equal(isConnected([3, 16, 23]), true)
  assert.equal(isConnected([0, 1, 40]), false)
})
