// Semantic checks, lowering and OpenQASM 3 output. This follows dnalang-core's `sema.py`,
// `lower.py` and `qc_ir.py`; tests/dnalang-compiler.test.mjs holds it to vectors produced by
// that compiler at the commit named below.
import { add, div, durationText, mul, parseDecimal, pyFloatRepr, rational, roundTo12, sub, toFloat } from './numbers.ts'
import type { Rational } from './numbers.ts'
import { at, DnaError, parse } from './parse.ts'
import type { Dimension, Expr, Gene, Organism, Pos } from './parse.ts'

export const UPSTREAM = {
  repository: 'https://github.com/quantum-osiris/dnalang-core',
  version: '0.4.0',
  commit: '65a5e5a007220a8487790ec35a6f55fa21a47919',
} as const

export interface Op {
  name: string
  qubits: number[]
  params: number[]
  /** Exact seconds, for `delay` only. */
  duration: Rational | null
  cbit: number | null
}

export interface Circuit {
  name: string
  qubits: number
  cbits: string[]
  ops: Op[]
  warnings: string[]
}

const GATE_ARITY: Readonly<Record<string, readonly [params: number, qubits: number]>> = {
  h: [0, 1], x: [0, 1], y: [0, 1], z: [0, 1], s: [0, 1], t: [0, 1], sx: [0, 1],
  rx: [1, 1], ry: [1, 1], rz: [1, 1], cx: [0, 2], cz: [0, 2], swap: [0, 2],
}

interface Typed {
  value: number
  exact: Rational | null
  dim: Dimension
}
type Env = ReadonlyMap<string, Typed>

const ZERO = rational(0n)
const isNegative = (typed: Typed) => (typed.exact !== null && typed.exact.num < 0n) || typed.value < 0
const fromDuration = (exact: Rational): Typed => ({ value: toFloat(exact), exact, dim: 'duration' })
const fail = (message: string): never => {
  throw new DnaError('check', message)
}

/** The exact value of a float's shortest decimal text, which is how upstream keeps durations exact. */
function fromFloatText(value: number): Rational | null {
  if (!Number.isFinite(value)) return null
  const exact = parseDecimal(pyFloatRepr(Math.abs(value)))
  return exact && value < 0 ? sub(ZERO, exact) : exact
}

function callFunction(expr: Extract<Expr, { kind: 'call' }>, args: Typed[]): number {
  const wrongCount = () => fail(`${at(expr.pos)}: wrong argument count for '${expr.name}'`)
  if (expr.name === 'sqrt') {
    if (args.length !== 1) wrongCount()
    if (args[0].value < 0) fail(`${at(expr.pos)}: domain error in 'sqrt'`)
    return Math.sqrt(args[0].value)
  }
  if (args.length !== 0) wrongCount()
  return expr.name === 'pi' ? Math.PI : (1 + Math.sqrt(5)) / 2
}

function evaluate(expr: Expr, env: Env): Typed {
  if (expr.kind === 'const') return { value: expr.value, exact: expr.exact, dim: expr.dim }
  if (expr.kind === 'param') {
    return env.get(expr.name) ?? fail(`${at(expr.pos)}: unknown parameter '${expr.name}'`)
  }
  if (expr.kind === 'call') {
    if (!['pi', 'phi', 'sqrt'].includes(expr.name)) fail(`${at(expr.pos)}: unknown function '${expr.name}'`)
    const args = expr.args.map((arg) => evaluate(arg, env))
    if (args.some((arg) => arg.dim === 'duration')) {
      fail(`${at(expr.pos)}: function '${expr.name}' requires dimensionless argument, got duration`)
    }
    const value = callFunction(expr, args)
    return value === 0 ? { value, exact: ZERO, dim: 'zero' } : { value, exact: null, dim: 'scalar' }
  }

  const a = evaluate(expr.left, env)
  const b = evaluate(expr.right, env)
  const finish = (value: number, exact: Rational | null, dim: Dimension): Typed => ({
    value: exact && dim === 'duration' ? toFloat(exact) : value,
    exact,
    dim,
  })
  if (expr.op === '+' || expr.op === '-') {
    let dim = a.dim
    if (a.dim === 'zero') dim = b.dim
    else if (b.dim !== 'zero' && a.dim !== b.dim) {
      fail(`${at(expr.pos)}: dimension mismatch in '${expr.op}': cannot combine ${a.dim} and ${b.dim}`)
    }
    const value = expr.op === '+' ? a.value + b.value : a.value - b.value
    return finish(value, a.exact && b.exact && (expr.op === '+' ? add : sub)(a.exact, b.exact), dim)
  }
  if (expr.op === '*') {
    if (a.dim === 'duration' && b.dim === 'duration') {
      fail(`${at(expr.pos)}: dimension error: cannot multiply two durations`)
    }
    const dims = [a.dim, b.dim]
    const dim = dims.includes('duration') ? 'duration' : dims.includes('zero') ? 'zero' : 'scalar'
    const value = a.value * b.value
    if (a.exact && b.exact) return finish(value, mul(a.exact, b.exact), dim)
    return { value, exact: dim === 'duration' ? fromFloatText(value) : null, dim }
  }

  if (b.exact?.num === 0n || b.value === 0) fail(`${at(expr.pos)}: division by zero`)
  let dim = a.dim
  if (b.dim === 'duration') {
    if (a.dim === 'scalar') fail(`${at(expr.pos)}: dimension error: cannot divide scalar by duration`)
    dim = 'scalar'
  }
  const value = a.value / b.value
  if (a.exact && b.exact) return finish(value, div(a.exact, b.exact), dim)
  return { value, exact: dim === 'duration' ? fromFloatText(value) : null, dim }
}

function mentionsParam(expr: Expr): boolean {
  if (expr.kind === 'param') return true
  if (expr.kind === 'binary') return mentionsParam(expr.left) || mentionsParam(expr.right)
  return expr.kind === 'call' && expr.args.some(mentionsParam)
}

const hasRepeats = (items: readonly unknown[]) => new Set(items).size !== items.length

class Checker {
  readonly errors: string[] = []
  readonly warnings: string[] = []

  private error(pos: Pos, message: string) {
    this.errors.push(`${at(pos)}: ${message}`)
  }

  /** Runs one evaluation, recording its error instead of stopping the whole check. */
  private attempt(run: () => void) {
    try {
      run()
    } catch (error) {
      if (!(error instanceof DnaError)) throw error
      this.errors.push(error.message)
    }
  }

  gene(gene: Gene) {
    const ports = new Set(gene.ports)
    if (hasRepeats(gene.ports)) this.error(gene.pos, `gene '${gene.name}' declares a port twice`)
    if (hasRepeats(gene.params.map((p) => p.name))) {
      this.error(gene.pos, `gene '${gene.name}' declares a parameter twice`)
    }
    const env: Env = new Map(
      gene.params.map((p) => [
        p.name,
        p.type === 'duration'
          ? fromDuration(rational(1n, 1_000_000n))
          : { value: 1, exact: rational(1n), dim: 'scalar' as const },
      ]),
    )
    const echoes = new Map(gene.ports.map((port) => [port, { X: 0, Y: 0 }]))
    const cbits = new Set<string>()

    for (const s of gene.body) {
      for (const port of s.kind === 'measure' ? [s.qubit] : s.qubits) {
        if (!ports.has(port)) this.error(s.pos, `port '${port}' not declared in gene '${gene.name}'`)
      }
      if (s.kind === 'gate') {
        const [params, qubits] = GATE_ARITY[s.op]
        if (s.args.length !== params) {
          this.error(s.pos, `${s.op} takes ${params} parameter(s), got ${s.args.length}`)
        }
        if (s.qubits.length !== qubits) {
          this.error(s.pos, `${s.op} acts on ${qubits} qubit(s), got ${s.qubits.length}`)
        }
        if (qubits >= 2 && hasRepeats(s.qubits)) this.error(s.pos, `${s.op} needs ${qubits} distinct qubits`)
        for (const arg of s.args) {
          this.attempt(() => {
            const typed = evaluate(arg, env)
            if (typed.dim === 'duration') {
              this.error(arg.pos, `gate '${s.op}' expects angle parameter, got duration`)
            } else if (!Number.isFinite(typed.value)) {
              this.error(arg.pos, `gate '${s.op}' parameter is non-finite`)
            }
          })
        }
      } else if (s.kind === 'measure') {
        if (!/^[\p{ID_Start}_]\p{ID_Continue}*$/u.test(s.cbit)) {
          this.error(s.pos, `invalid measurement destination '${s.cbit}'`)
        } else if (ports.has(s.cbit)) {
          this.error(s.pos, `measurement destination '${s.cbit}' collides with declared qubit port`)
        } else if (cbits.has(s.cbit)) {
          this.error(s.pos, `duplicate measurement destination '${s.cbit}' in gene '${gene.name}'`)
        } else {
          cbits.add(s.cbit)
        }
      } else {
        if (hasRepeats(s.qubits)) this.error(s.pos, `${s.kind} acts on duplicate qubit ports`)
        if (s.kind === 'echo') {
          for (const port of s.qubits) {
            const count = echoes.get(port)
            if (count) count[s.pauli] += 1
          }
        } else if (s.kind === 'wait') {
          this.attempt(() => {
            const typed = evaluate(s.duration, env)
            if (typed.dim === 'scalar') {
              this.error(s.duration.pos, 'wait requires a duration expression (ns/us/ms/s), got scalar')
            } else if (isNegative(typed) && !mentionsParam(s.duration)) {
              this.error(s.pos, `wait duration must be non-negative (got ${pyFloatRepr(typed.value)} s)`)
            }
          })
        }
      }
    }
    for (const port of gene.ports) {
      const { X, Y } = echoes.get(port)!
      if (X % 2 || Y % 2) {
        this.warnings.push(
          `${at(gene.pos)}: dd-parity: gene '${gene.name}' port '${port}' has ${X} X and ${Y} Y echoes; net action is a Pauli, not identity`,
        )
      }
    }
  }

  instance(instance: Organism['genome'][number], gene: Gene) {
    const { pos } = instance
    if (instance.args.length !== gene.params.length) {
      this.error(pos, `gene '${gene.name}' takes ${gene.params.length} arg(s), got ${instance.args.length}`)
    }
    if (instance.qubits.length !== gene.ports.length) {
      this.error(
        pos,
        `gene '${gene.name}' has ${gene.ports.length} port(s), got ${instance.qubits.length} qubits`,
      )
    }
    if (hasRepeats(instance.qubits)) this.error(pos, 'instance binds the same qubit to two ports')
    for (const q of instance.qubits) if (q < 0) this.error(pos, `negative qubit index ${q}`)

    const env = new Map<string, Typed>()
    gene.params.slice(0, instance.args.length).forEach((param, index) => {
      const arg = instance.args[index]
      this.attempt(() => {
        const typed = evaluate(arg, new Map())
        if (param.type === 'duration') {
          if (typed.dim === 'scalar') {
            this.error(arg.pos, `parameter '${param.name}' requires a duration unit (ns/us/ms/s), got scalar`)
          } else if (isNegative(typed)) {
            this.error(arg.pos, `duration '${param.name}' must be non-negative`)
          } else {
            env.set(param.name, fromDuration(typed.exact ?? fromFloatText(typed.value)!))
          }
        } else if (param.type === 'int') {
          if (typed.dim === 'duration') {
            this.error(arg.pos, `parameter '${param.name}' must be an integer, got duration`)
          } else if (!Number.isInteger(typed.value)) {
            this.error(arg.pos, `parameter '${param.name}' must be an integer`)
          } else {
            env.set(param.name, {
              value: typed.value,
              exact: rational(BigInt(typed.value)),
              dim: typed.value === 0 ? 'zero' : 'scalar',
            })
          }
        } else if (typed.dim === 'duration') {
          this.error(arg.pos, `parameter '${param.name}' expects an angle, got duration`)
        } else if (!Number.isFinite(typed.value)) {
          this.error(arg.pos, `parameter '${param.name}' is non-finite`)
        } else {
          env.set(param.name, typed)
        }
      })
    })
    if (env.size !== gene.params.length) return
    for (const s of gene.body) {
      if (s.kind !== 'wait') continue
      this.attempt(() => {
        const typed = evaluate(s.duration, env)
        if (isNegative(typed)) {
          this.error(
            s.pos,
            `wait duration must be non-negative (instantiated at ${at(pos)} to ${pyFloatRepr(typed.value)} s)`,
          )
        }
      })
    }
  }
}

function check(organism: Organism): { genes: Map<string, Gene>; warnings: string[] } {
  const checker = new Checker()
  checker.warnings.push(...organism.warnings)
  const genes = new Map<string, Gene>()
  for (const gene of organism.genes) {
    if (genes.has(gene.name)) checker.errors.push(`${at(gene.pos)}: duplicate gene '${gene.name}'`)
    genes.set(gene.name, gene)
    checker.gene(gene)
  }
  for (const instance of organism.genome) {
    const gene = genes.get(instance.gene)
    if (gene) checker.instance(instance, gene)
    else checker.errors.push(`${at(instance.pos)}: unknown gene '${instance.gene}'`)
  }
  if (organism.genome.length === 0) checker.errors.push(`${at(organism.pos)}: genome is empty`)
  if (checker.errors.length) fail(checker.errors.join('; '))
  return { genes, warnings: checker.warnings }
}

export function compile(source: string): Circuit {
  const organism = parse(source)
  const { genes, warnings } = check(organism)
  const ops: Op[] = []
  const cbits: string[] = []
  const push = (name: string, qubits: number[], rest: Partial<Op> = {}) =>
    ops.push({ name, qubits, params: [], duration: null, cbit: null, ...rest })

  for (const instance of organism.genome) {
    const gene = genes.get(instance.gene)!
    // Instance arguments are lowered as written: an `int` keeps its float form, as upstream does.
    const env: Env = new Map(gene.params.map((p, index) => [p.name, evaluate(instance.args[index], new Map())]))
    const port = new Map(gene.ports.map((name, index) => [name, instance.qubits[index]]))
    const physical = (names: string[]) => names.map((name) => port.get(name)!)
    for (const s of gene.body) {
      if (s.kind === 'gate') {
        push(s.op, physical(s.qubits), { params: s.args.map((arg) => evaluate(arg, env).value) })
      } else if (s.kind === 'wait') {
        const { exact, value } = evaluate(s.duration, env)
        for (const q of physical(s.qubits)) push('delay', [q], { duration: exact ?? fromFloatText(value) })
      } else if (s.kind === 'echo') {
        for (const q of physical(s.qubits)) push(s.pauli.toLowerCase(), [q])
      } else if (s.kind === 'measure') {
        push('measure', physical([s.qubit]), { cbit: cbits.length })
        cbits.push(`${instance.gene}${cbits.length}_${s.cbit}`)
      } else {
        push('barrier', physical(s.qubits))
      }
    }
    push('barrier', [...instance.qubits])
  }

  ops.forEach((op, index) => {
    for (const p of op.params) {
      if (!Number.isFinite(p)) {
        fail(`Op #${index} (${op.name}) has unresolved or non-finite parameter ${pyFloatRepr(p)}`)
      }
    }
  })
  const qubits = 1 + organism.genome.reduce((most, instance) => Math.max(most, ...instance.qubits), 0)
  return { name: organism.name, qubits, cbits, ops, warnings }
}

/** The exact text dnalang-core hashes to identify a circuit. */
export function canonicalCircuit(circuit: Circuit): string {
  const rows = circuit.ops.map((op) => {
    const params = op.params.map((p) => pyFloatRepr(roundTo12(p))).join(',')
    const duration = op.duration ? `"${durationText(op.duration)}"` : 'null'
    return `["${op.name}",[${op.qubits.join(',')}],[${params}],${duration},${op.cbit ?? 'null'}]`
  })
  return `[${rows.join(',')}]`
}

export function toQasm3(circuit: Circuit): string {
  const lines = [
    'OPENQASM 3.0;',
    'include "stdgates.inc";',
    `qubit[${circuit.qubits}] q;`,
    `bit[${circuit.cbits.length}] c;`,
  ]
  for (const op of circuit.ops) {
    const operands = op.qubits.map((q) => `q[${q}]`).join(', ')
    if (op.name === 'delay') {
      const nanoseconds = durationText(mul(op.duration!, rational(1_000_000_000n)))
      if (nanoseconds.includes('/')) {
        throw new DnaError(
          'timing',
          `Delay duration ${durationText(op.duration!)} s has no exact OpenQASM 3 physical-unit literal (it is ${nanoseconds} ns, a non-terminating decimal in every unit)`,
        )
      }
      lines.push(`delay[${nanoseconds}ns] ${operands};`)
    } else if (op.name === 'measure') {
      lines.push(`c[${op.cbit}] = measure ${operands};`)
    } else if (op.params.length) {
      lines.push(`${op.name}(${op.params.map(pyFloatRepr).join(', ')}) ${operands};`)
    } else {
      lines.push(`${op.name} ${operands};`)
    }
  }
  return `${lines.join('\n')}\n`
}

/** Circuit depth, counting measurements and delays but not barriers. */
export function depth(circuit: Circuit): number {
  const level = new Map<number, number>()
  let deepest = 0
  for (const op of circuit.ops) {
    if (op.name === 'barrier') continue
    const next = Math.max(...op.qubits.map((q) => level.get(q) ?? 0)) + 1
    for (const q of op.qubits) level.set(q, next)
    deepest = Math.max(deepest, next)
  }
  return deepest
}
