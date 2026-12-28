import type { Diagram, DiagramItem } from '@/lib/dnalang/diagram'

const ROW = 52
const LEFT = 46
const TOP = 28

const y = (row: number) => TOP + row * ROW

function Box({ x, row, width, label, dashed }: { x: number; row: number; width: number; label: string; dashed?: boolean }) {
  return (
    <g>
      <rect
        x={x + 4}
        y={y(row) - 16}
        width={width - 8}
        height="32"
        rx="3"
        fill={dashed ? 'var(--background)' : 'var(--secondary)'}
        stroke={dashed ? 'var(--input)' : 'var(--foreground)'}
        strokeWidth="1.5"
        strokeDasharray={dashed ? '4 3' : undefined}
      />
      <text x={x + width / 2} y={y(row) + 5} textAnchor="middle" fontSize="14" fill="var(--foreground)">
        {label}
      </text>
    </g>
  )
}

function Item({ item }: { item: DiagramItem }) {
  const { kind, rows, x: start, width, label } = item
  const x = start + LEFT
  const middle = x + width / 2
  const [first, second] = rows
  if (kind === 'gate') return <Box x={x} row={first} width={width} label={label} />
  if (kind === 'wait') return <Box x={x} row={first} width={width} label={label} dashed />
  if (kind === 'measure') {
    return (
      <g stroke="var(--foreground)" strokeWidth="1.5" fill="none">
        <rect x={x + 4} y={y(first) - 16} width={width - 8} height="32" rx="3" fill="var(--secondary)" />
        <path d={`M${middle - 10} ${y(first) + 7}a10 10 0 0 1 20 0M${middle} ${y(first) + 7}l7 -14`} />
      </g>
    )
  }
  if (kind === 'barrier') {
    return (
      <line
        x1={middle}
        x2={middle}
        y1={y(Math.min(...rows)) - 22}
        y2={y(Math.max(...rows)) + 22}
        stroke="var(--input)"
        strokeDasharray="2 4"
      />
    )
  }
  return (
    <g stroke="var(--foreground)" strokeWidth="1.5">
      <line x1={middle} x2={middle} y1={y(first)} y2={y(second)} />
      {kind === 'swap' ? (
        rows.map((row) => <path key={row} d={`M${middle - 6} ${y(row) - 6}l12 12m0 -12l-12 12`} strokeWidth="2.2" />)
      ) : (
        <>
          <circle cx={middle} cy={y(first)} r="5" fill="var(--foreground)" />
          {kind === 'phase' ? (
            <circle cx={middle} cy={y(second)} r="5" fill="var(--foreground)" />
          ) : (
            <>
              <circle cx={middle} cy={y(second)} r="12" fill="var(--background)" />
              <path d={`M${middle - 12} ${y(second)}h24M${middle} ${y(second) - 12}v24`} />
            </>
          )}
        </>
      )}
    </g>
  )
}

export function CircuitDiagram({ diagram, summary }: { diagram: Diagram; summary: string }) {
  const width = LEFT + diagram.width + 16
  const height = TOP + (diagram.qubits.length - 1) * ROW + 30
  return (
    <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Circuit drawing, scrolls sideways">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary}>
        {diagram.qubits.map((qubit, row) => (
          <g key={qubit}>
            <line x1={LEFT - 6} x2={width} y1={y(row)} y2={y(row)} stroke="var(--input)" />
            <text x="0" y={y(row) + 5} fontSize="15" fill="var(--muted-foreground)">
              q{qubit}
            </text>
          </g>
        ))}
        {diagram.items.map((item, index) => (
          <Item key={index} item={item} />
        ))}
      </svg>
    </div>
  )
}
