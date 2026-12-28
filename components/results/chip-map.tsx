import { COUPLERS, SITES } from '@/lib/chip'
import type { Placement, Verdict } from '@/lib/results'

const STEP_X = 44
const STEP_Y = 40
const MARGIN = 26
const WIDTH = 15 * STEP_X + 2 * MARGIN
const HEIGHT = 14 * STEP_Y + 2 * MARGIN

const at = (qubit: number) => ({ x: MARGIN + SITES[qubit].x * STEP_X, y: MARGIN + SITES[qubit].y * STEP_Y })

const FILL: Record<Verdict, string> = {
  supported: 'var(--supported)',
  partial: 'var(--partial)',
  null: 'var(--null)',
  refuted: 'var(--refuted)',
}

function describe({ device, patches, label, marked }: Placement): string {
  const count = patches.reduce((sum, patch) => sum + patch.length, 0)
  const flagged = marked ? ` Qubit ${marked.qubit} is marked. ${marked.note}` : ''
  return `Map of the 156 qubits of ${device}. ${label}: ${count} qubits lit, ${patches
    .map((patch) => patch.join(', '))
    .join('; ')}.${flagged}`
}

/** The chip as it is wired. Used qubits are lit in the order the circuit visits them. */
export function ChipMap({ placement, verdict }: { placement: Placement; verdict: Verdict }) {
  const order = new Map<number, number>()
  const patchOf = new Map<number, number>()
  placement.patches.forEach((patch, index) =>
    patch.forEach((qubit) => {
      order.set(qubit, order.size)
      patchOf.set(qubit, index)
    }),
  )
  const color = FILL[verdict]
  const { marked } = placement

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={describe(placement)} className="block h-auto w-full">
      <g strokeWidth="2" stroke="var(--plate-line)">
        {COUPLERS.map(([a, b]) => {
          const from = at(a)
          const to = at(b)
          const lit = patchOf.has(a) && patchOf.get(a) === patchOf.get(b)
          return (
            <line
              key={`${a}-${b}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              {...(lit
                ? {
                    className: 'coupler-lit',
                    stroke: color,
                    strokeWidth: 5,
                    style: { '--order': Math.max(order.get(a)!, order.get(b)!) } as React.CSSProperties,
                  }
                : null)}
            />
          )
        })}
      </g>
      {SITES.map(({ qubit }) => {
        const { x, y } = at(qubit)
        const position = order.get(qubit)
        return position === undefined ? (
          <circle key={qubit} cx={x} cy={y} r="6" fill="var(--plate)" stroke="var(--plate-line)" strokeWidth="2" />
        ) : (
          <circle
            key={qubit}
            cx={x}
            cy={y}
            r="13"
            fill={color}
            className="qubit-lit"
            style={{ '--order': position } as React.CSSProperties}
          />
        )
      })}
      <g fontSize="12.5" fontWeight="700" textAnchor="middle" fill="var(--plate)" aria-hidden="true">
        {[...order.keys()].map((qubit) => {
          const { x, y } = at(qubit)
          return (
            <text key={qubit} x={x} y={y + 4.4}>
              {qubit}
            </text>
          )
        })}
      </g>
      {marked ? (
        <circle
          cx={at(marked.qubit).x}
          cy={at(marked.qubit).y}
          r="19"
          fill="none"
          stroke="var(--plate-foreground)"
          strokeWidth="3"
        />
      ) : null}
    </svg>
  )
}
