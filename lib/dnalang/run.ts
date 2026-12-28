// One playground run: compile, simulate, and write a receipt that anyone can reproduce.
import { canonicalize, sha256Digest } from '../mission/canonical.ts'
import { canonicalCircuit, compile, depth, toQasm3, UPSTREAM } from './compile.ts'
import { layout } from './diagram.ts'
import type { Diagram } from './diagram.ts'
import { DnaError } from './parse.ts'
import { distribution, RNG, sample } from './simulate.ts'

export const PROTOCOL = 1
export const MAX_SOURCE_BYTES = 64 * 1024
export const MAX_SHOTS = 100_000
export const MAX_SEED = 0xffffffff

export interface RunRequest {
  source: string
  shots: number
  seed: number
}

export interface OutcomeRow {
  bits: string
  count: number
  probability: number
}

export interface Receipt {
  schema: 'quantumosiris.dnalang_playground_receipt.v1'
  execution_class: 'CLASSICAL_SIMULATOR'
  compiler: { repository: string; version: string; commit: string }
  source_sha256: string
  circuit_sha256: string
  qasm_sha256: string | null
  organism: string
  qubits: number
  classical_bits: string[]
  depth: number
  shots: number
  seed: number
  rng: string
  counts: Record<string, number>
  receipt_sha256: string
}

export interface RunResult {
  request: RunRequest
  organism: string
  qubits: number
  depth: number
  operations: number
  classicalBits: string[]
  warnings: string[]
  diagram: Diagram | null
  qasm: string | null
  /** Why there is no OpenQASM or no simulation, when there is none. */
  qasmProblem: string | null
  outcomes: OutcomeRow[]
  simulationProblem: string | null
  receipt: Receipt | null
}

export type RunReply =
  | { v: typeof PROTOCOL; id: number; ok: true; result: RunResult }
  | { v: typeof PROTOCOL; id: number; ok: false; title: string; message: string }

const TITLES: Record<DnaError['stage'], string> = {
  lexer: 'This program has text the compiler cannot read',
  parser: 'This program has a syntax error',
  check: 'This program does not check out',
  timing: 'A duration in this program cannot be used',
  unsupported: 'This page does not support that',
}

/** Turns the compiler's "3:5: message" into words. */
const readable = (message: string) => message.replace(/\b(\d+):(\d+): /g, 'Line $1, column $2: ')

export function describeFailure(error: unknown): { title: string; message: string } {
  if (error instanceof DnaError) return { title: TITLES[error.stage], message: readable(error.message) }
  return {
    title: 'The run failed',
    message: error instanceof Error ? error.message : 'The simulator stopped without giving a reason.',
  }
}

function attempt<T>(work: () => T): { value: T; problem: null } | { value: null; problem: string } {
  try {
    return { value: work(), problem: null }
  } catch (error) {
    if (error instanceof DnaError) return { value: null, problem: readable(error.message) }
    throw error
  }
}

export async function runProgram(request: RunRequest): Promise<RunResult> {
  const { source, shots, seed } = request
  if (new TextEncoder().encode(source).length > MAX_SOURCE_BYTES) {
    throw new DnaError('unsupported', `Programs here can be up to ${MAX_SOURCE_BYTES / 1024} KB.`)
  }
  if (!Number.isInteger(shots) || shots < 1 || shots > MAX_SHOTS) {
    throw new DnaError('unsupported', `Shots must be a whole number from 1 to ${MAX_SHOTS.toLocaleString('en-US')}.`)
  }
  if (!Number.isInteger(seed) || seed < 0 || seed > MAX_SEED) {
    throw new DnaError('unsupported', `The seed must be a whole number from 0 to ${MAX_SEED}.`)
  }

  const circuit = compile(source)
  const qasm = attempt(() => toQasm3(circuit))
  const measured = circuit.cbits.length > 0
  const exact = measured
    ? attempt(() => distribution(circuit))
    : { value: null, problem: 'Nothing is measured, so there is nothing to count. Add a cleave to read a qubit.' }

  let outcomes: OutcomeRow[] = []
  let receipt: Receipt | null = null
  if (exact.value) {
    const counts = new Map(sample(exact.value, shots, seed).map(({ bits, count }) => [bits, count]))
    outcomes = exact.value.map(({ bits, probability }) => ({ bits, probability, count: counts.get(bits) ?? 0 }))
    const body = {
      schema: 'quantumosiris.dnalang_playground_receipt.v1' as const,
      execution_class: 'CLASSICAL_SIMULATOR' as const,
      compiler: { ...UPSTREAM },
      source_sha256: await sha256Digest(source),
      circuit_sha256: await sha256Digest(canonicalCircuit(circuit)),
      qasm_sha256: qasm.value === null ? null : await sha256Digest(qasm.value),
      organism: circuit.name,
      qubits: circuit.qubits,
      classical_bits: circuit.cbits,
      depth: depth(circuit),
      shots,
      seed,
      rng: RNG,
      counts: Object.fromEntries(counts),
    }
    receipt = { ...body, receipt_sha256: await sha256Digest(canonicalize(body)) }
  }

  return {
    request,
    organism: circuit.name,
    qubits: circuit.qubits,
    depth: depth(circuit),
    operations: circuit.ops.filter((op) => op.name !== 'barrier').length,
    classicalBits: circuit.cbits,
    warnings: circuit.warnings.map(readable),
    diagram: layout(circuit),
    qasm: qasm.value,
    qasmProblem: qasm.problem,
    outcomes,
    simulationProblem: exact.problem,
    receipt,
  }
}
