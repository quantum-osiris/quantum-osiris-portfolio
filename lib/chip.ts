// The 156-qubit heavy-hex lattice shared by IBM's Heron r2 processors (ibm_fez, ibm_marrakesh,
// ibm_kingston): eight rows of sixteen qubits, joined by four connector qubits between rows.

const ROWS = 8
const COLUMNS = 16
const ROW_STRIDE = 20
const CONNECTOR_COLUMNS = [
  [3, 7, 11, 15],
  [1, 5, 9, 13],
] as const

export const QUBIT_COUNT = 156

export interface Site {
  qubit: number
  /** Lattice column, 0 to 15. */
  x: number
  /** Lattice row in half steps: even for a row of sixteen, odd for a connector. */
  y: number
}

function siteOf(qubit: number): Site {
  const row = Math.floor(qubit / ROW_STRIDE)
  const offset = qubit % ROW_STRIDE
  if (offset < COLUMNS) return { qubit, x: offset, y: 2 * row }
  return { qubit, x: CONNECTOR_COLUMNS[row % 2][offset - COLUMNS], y: 2 * row + 1 }
}

export const SITES: readonly Site[] = Array.from({ length: QUBIT_COUNT }, (_, qubit) => siteOf(qubit))

/** Every pair of qubits wired together, lower number first. */
export const COUPLERS: readonly (readonly [number, number])[] = SITES.flatMap(({ qubit, x, y }) => {
  const row = y / 2
  if (Number.isInteger(row)) return x < COLUMNS - 1 ? [[qubit, qubit + 1] as const] : []
  const above = Math.floor(row) * ROW_STRIDE + x
  return [[above, qubit] as const, [qubit, above + ROW_STRIDE] as const]
}).sort((a, b) => a[0] - b[0] || a[1] - b[1])

/** The couplers whose two ends are both in `qubits`. */
export function couplersWithin(qubits: readonly number[]): (readonly [number, number])[] {
  const used = new Set(qubits)
  return COUPLERS.filter(([a, b]) => used.has(a) && used.has(b))
}

/** True when the qubits form one connected patch of the chip. */
export function isConnected(qubits: readonly number[]): boolean {
  const reached = new Set(qubits.slice(0, 1))
  const wires = couplersWithin(qubits)
  for (let grew = true; grew; ) {
    grew = false
    for (const [a, b] of wires) {
      if (reached.has(a) !== reached.has(b)) {
        reached.add(a).add(b)
        grew = true
      }
    }
  }
  return reached.size === new Set(qubits).size
}
