// Exact, noiseless simulation of a compiled circuit. Waits and barriers do nothing here, so this
// says what a perfect machine would do. It is a classical calculation, not a hardware result.
import { DnaError } from './parse.ts'
import type { Circuit, Op } from './compile.ts'

export const MAX_ACTIVE_QUBITS = 12
export const MAX_BRANCHES = 256
/** Probabilities are kept as whole trillionths, so sampling does not depend on the last float digit. */
const SCALE = 1e12

export interface Outcome {
  /** Classical bits, highest index first, the way Qiskit prints them. */
  bits: string
  probability: number
}
export interface Count {
  bits: string
  count: number
}

interface Branch {
  weight: number
  re: Float64Array
  im: Float64Array
  bits: Map<number, 0 | 1>
}

type Matrix = readonly [number, number, number, number, number, number, number, number]
const R = Math.SQRT1_2

/** Row-major 2x2 matrices as re, im pairs. */
function matrixFor(op: Op): Matrix {
  const half = (op.params[0] ?? 0) / 2
  const c = Math.cos(half)
  const s = Math.sin(half)
  switch (op.name) {
    case 'h': return [R, 0, R, 0, R, 0, -R, 0]
    case 'x': return [0, 0, 1, 0, 1, 0, 0, 0]
    case 'y': return [0, 0, 0, -1, 0, 1, 0, 0]
    case 'z': return [1, 0, 0, 0, 0, 0, -1, 0]
    case 's': return [1, 0, 0, 0, 0, 0, 0, 1]
    case 't': return [1, 0, 0, 0, 0, 0, R, R]
    case 'sx': return [0.5, 0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.5]
    case 'rx': return [c, 0, 0, -s, 0, -s, c, 0]
    case 'ry': return [c, 0, -s, 0, s, 0, c, 0]
    case 'rz': return [c, -s, 0, 0, 0, 0, c, s]
    default: throw new DnaError('unsupported', `The simulator has no gate called ${op.name}.`)
  }
}

function applyOneQubit({ re, im }: Branch, bit: number, m: Matrix) {
  const step = 1 << bit
  for (let base = 0; base < re.length; base += 2 * step) {
    for (let i = base; i < base + step; i++) {
      const j = i + step
      const [ar, ai, br, bi] = [re[i], im[i], re[j], im[j]]
      re[i] = m[0] * ar - m[1] * ai + m[2] * br - m[3] * bi
      im[i] = m[0] * ai + m[1] * ar + m[2] * bi + m[3] * br
      re[j] = m[4] * ar - m[5] * ai + m[6] * br - m[7] * bi
      im[j] = m[4] * ai + m[5] * ar + m[6] * bi + m[7] * br
    }
  }
}

function applyTwoQubit({ re, im }: Branch, name: string, a: number, b: number) {
  const maskA = 1 << a
  const maskB = 1 << b
  for (let i = 0; i < re.length; i++) {
    if (name === 'cz') {
      if (i & maskA && i & maskB) {
        re[i] = -re[i]
        im[i] = -im[i]
      }
      continue
    }
    // cx swaps |1,0> with |1,1>; swap exchanges |1,0> with |0,1>.
    if (!(i & maskA) || i & maskB) continue
    const j = name === 'cx' ? i | maskB : (i ^ maskA) | maskB
    ;[re[i], re[j]] = [re[j], re[i]]
    ;[im[i], im[j]] = [im[j], im[i]]
  }
}

function collapse(branch: Branch, bit: number, cbit: number): Branch[] {
  const mask = 1 << bit
  const weight = [0, 0]
  for (let i = 0; i < branch.re.length; i++) {
    weight[i & mask ? 1 : 0] += branch.re[i] ** 2 + branch.im[i] ** 2
  }
  return ([0, 1] as const)
    .filter((value) => weight[value] > 1e-14)
    .map((value) => {
      const norm = 1 / Math.sqrt(weight[value])
      const keep = (amplitude: number, i: number) => ((i & mask ? 1 : 0) === value ? amplitude * norm : 0)
      return {
        weight: branch.weight * weight[value],
        re: branch.re.map(keep),
        im: branch.im.map(keep),
        bits: new Map(branch.bits).set(cbit, value),
      }
    })
}

/** Exact outcome probabilities over the classical bits, largest first. */
export function distribution(circuit: Circuit): Outcome[] {
  const ops = circuit.ops.filter((op) => op.name !== 'barrier' && op.name !== 'delay')
  const active = [...new Set(ops.flatMap((op) => op.qubits))].sort((a, b) => a - b)
  if (active.length > MAX_ACTIVE_QUBITS) {
    throw new DnaError(
      'unsupported',
      `This circuit uses ${active.length} qubits. The browser simulator stops at ${MAX_ACTIVE_QUBITS}; the OpenQASM above is still complete.`,
    )
  }
  const slot = new Map(active.map((q, index) => [q, index]))
  const lastUse = new Map<number, number>()
  ops.forEach((op, index) => op.qubits.forEach((q) => lastUse.set(q, index)))

  const size = 1 << active.length
  const start: Branch = { weight: 1, re: new Float64Array(size), im: new Float64Array(size), bits: new Map() }
  start.re[0] = 1
  let branches = [start]
  const atTheEnd: { mask: number; cbit: number }[] = []

  ops.forEach((op, index) => {
    const bits = op.qubits.map((q) => slot.get(q)!)
    if (op.name === 'measure') {
      if (lastUse.get(op.qubits[0]) === index) {
        atTheEnd.push({ mask: 1 << bits[0], cbit: op.cbit! })
        return
      }
      branches = branches.flatMap((branch) => collapse(branch, bits[0], op.cbit!))
      if (branches.length > MAX_BRANCHES) {
        throw new DnaError(
          'unsupported',
          `Mid-circuit measurements split this circuit into more than ${MAX_BRANCHES} branches, which is the browser limit.`,
        )
      }
    } else if (bits.length === 1) {
      const matrix = matrixFor(op)
      for (const branch of branches) applyOneQubit(branch, bits[0], matrix)
    } else {
      for (const branch of branches) applyTwoQubit(branch, op.name, bits[0], bits[1])
    }
  })

  const totals = new Map<string, number>()
  for (const branch of branches) {
    const text = Array.from({ length: circuit.cbits.length }, (_, cbit) => String(branch.bits.get(cbit) ?? 0))
    for (let i = 0; i < size; i++) {
      const probability = branch.weight * (branch.re[i] ** 2 + branch.im[i] ** 2)
      if (probability === 0) continue
      for (const { mask, cbit } of atTheEnd) text[cbit] = i & mask ? '1' : '0'
      const key = [...text].reverse().join('')
      totals.set(key, (totals.get(key) ?? 0) + probability)
    }
  }
  return [...totals]
    .map(([bits, probability]) => ({ bits, probability: Math.round(probability * SCALE) / SCALE }))
    .filter((outcome) => outcome.probability > 0)
    .sort((a, b) => b.probability - a.probability || (a.bits < b.bits ? -1 : 1))
}

export const RNG = 'xoshiro128** seeded by splitmix32'

/** xoshiro128**, returning 53-bit fractions in [0, 1). */
function generator(seed: number): () => number {
  let mix = seed >>> 0
  const split = () => {
    mix = (mix + 0x9e3779b9) >>> 0
    let z = mix
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad)
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97)
    return (z ^ (z >>> 15)) >>> 0
  }
  const s = [split(), split(), split(), split()]
  const rotate = (x: number, k: number) => ((x << k) | (x >>> (32 - k))) >>> 0
  const next = () => {
    const result = Math.imul(rotate(Math.imul(s[1], 5) >>> 0, 7), 9) >>> 0
    const t = s[1] << 9
    s[2] ^= s[0]
    s[3] ^= s[1]
    s[1] ^= s[2]
    s[0] ^= s[3]
    s[2] ^= t
    s[3] = rotate(s[3] >>> 0, 11)
    return result
  }
  return () => ((next() >>> 5) * 0x4000000 + (next() >>> 6)) / 2 ** 53
}

/** Draws `shots` outcomes. The same seed always gives the same counts. */
export function sample(outcomes: Outcome[], shots: number, seed: number): Count[] {
  const ordered = [...outcomes].sort((a, b) => (a.bits < b.bits ? -1 : 1))
  const weights = ordered.map((outcome) => Math.round(outcome.probability * SCALE))
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  const cumulative: number[] = []
  weights.reduce((sum, weight, index) => (cumulative[index] = sum + weight), 0)
  const counts = new Array<number>(ordered.length).fill(0)
  const random = generator(seed)
  for (let shot = 0; shot < shots; shot++) {
    const target = Math.floor(random() * total)
    let low = 0
    let high = cumulative.length - 1
    while (low < high) {
      const middle = (low + high) >> 1
      if (cumulative[middle] > target) high = middle
      else low = middle + 1
    }
    counts[low] += 1
  }
  return ordered
    .map((outcome, index) => ({ bits: outcome.bits, count: counts[index] }))
    .filter((entry) => entry.count > 0)
}
