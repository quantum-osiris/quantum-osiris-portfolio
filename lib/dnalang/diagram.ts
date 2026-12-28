import type { Circuit } from './compile.ts'
import { durationText, mul, rational } from './numbers.ts'
import type { Rational } from './numbers.ts'

export interface DiagramItem {
  kind: 'gate' | 'control' | 'phase' | 'swap' | 'measure' | 'wait' | 'barrier'
  label: string
  /** Rows of the drawing, in operand order. */
  rows: number[]
  x: number
  width: number
}

export interface Diagram {
  /** The physical qubit each row stands for. */
  qubits: number[]
  items: DiagramItem[]
  width: number
}

export const MAX_DRAWN_QUBITS = 16
export const MAX_DRAWN_OPS = 600

const WIDTH = { gate: 44, control: 44, phase: 44, swap: 44, measure: 44, wait: 74, barrier: 12 } as const

export function durationLabel(seconds: Rational): string {
  const ns = mul(seconds, rational(1_000_000_000n))
  return ns.num >= ns.den * 1000n
    ? `${durationText(mul(ns, rational(1n, 1000n)))} µs`
    : `${durationText(ns)} ns`
}

const angleLabel = (value: number) => {
  const turns = value / Math.PI
  for (const den of [1, 2, 3, 4, 6, 8]) {
    const num = Math.round(turns * den)
    if (num !== 0 && Math.abs(turns * den - num) < 1e-9) {
      const top = Math.abs(num) === 1 ? 'π' : `${Math.abs(num)}π`
      return `${num < 0 ? '−' : ''}${top}${den === 1 ? '' : `/${den}`}`
    }
  }
  return value.toFixed(2).replace('-', '−')
}

/** Places each operation as far left as its wires allow. Returns null when the drawing would not be readable. */
export function layout(circuit: Circuit): Diagram | null {
  const qubits = [...new Set(circuit.ops.flatMap((op) => op.qubits))].sort((a, b) => a - b)
  if (qubits.length > MAX_DRAWN_QUBITS || circuit.ops.length > MAX_DRAWN_OPS) return null
  const row = new Map(qubits.map((q, index) => [q, index]))
  const edge = new Array<number>(qubits.length).fill(0)
  const items: DiagramItem[] = []

  for (const op of circuit.ops) {
    const rows = op.qubits.map((q) => row.get(q)!)
    const top = Math.min(...rows)
    const bottom = Math.max(...rows)
    const kind: DiagramItem['kind'] =
      op.name === 'measure' ? 'measure'
      : op.name === 'delay' ? 'wait'
      : op.name === 'barrier' ? 'barrier'
      : op.name === 'cx' ? 'control'
      : op.name === 'cz' ? 'phase'
      : op.name === 'swap' ? 'swap'
      : 'gate'
    const label =
      kind === 'wait' ? durationLabel(op.duration!)
      : kind === 'gate' ? `${op.name.toUpperCase()}${op.params.length ? ` ${op.params.map(angleLabel).join(', ')}` : ''}`
      : ''
    const width = kind === 'gate' && op.params.length ? 74 : WIDTH[kind]
    const span = edge.slice(top, bottom + 1)
    const x = Math.max(...span)
    if (kind === 'barrier' && x === 0) continue
    items.push({ kind, label, rows, x, width })
    edge.fill(x + width, top, bottom + 1)
  }

  // A barrier with nothing after it separates nothing.
  const lastWork = Math.max(0, ...items.filter((item) => item.kind !== 'barrier').map((item) => item.x + item.width))
  const drawn = items.filter((item) => item.kind !== 'barrier' || item.x < lastWork)
  return { qubits, items: drawn, width: lastWork }
}
