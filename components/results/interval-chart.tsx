import { formatValue, VERDICTS } from '@/lib/results'
import type { Comparison, Verdict } from '@/lib/results'

const FILL: Record<Verdict, string> = {
  supported: 'bg-supported',
  partial: 'bg-partial',
  null: 'bg-null',
  refuted: 'bg-refuted',
}

/** Measured values on a shared axis that always includes zero, with intervals where the record gives them. */
export function IntervalChart({ comparison, verdict }: { comparison: Comparison; verdict: Verdict }) {
  const { rows, reference, title, note } = comparison
  const ends = [0, reference?.value ?? 0, ...rows.flatMap((row) => [row.value, row.low ?? row.value, row.high ?? row.value])]
  const low = Math.min(...ends)
  const span = Math.max(...ends) - low
  const percent = (value: number) => `${((value - low) / span) * 100}%`
  const hasIntervals = rows.some((row) => row.low !== undefined)

  return (
    <figure className="flex flex-col gap-4">
      <figcaption>
        <h3 className="text-lg font-bold">{title}</h3>
        {note || hasIntervals ? (
          <p className="text-base text-muted-foreground">{note ?? 'Bars show 95% intervals.'}</p>
        ) : null}
      </figcaption>
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">
          {title}. Verdict: {VERDICTS[verdict].label}.
        </caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="align-middle">
              <th scope="row" className="w-[34%] py-1.5 pr-4 text-left leading-snug font-normal sm:w-[30%]">
                {row.label}
              </th>
              <td className="relative h-10" aria-hidden="true">
                <span className="absolute inset-y-0 w-px bg-input" style={{ left: percent(0) }} />
                {reference && reference.value !== 0 ? (
                  <span
                    className="absolute inset-y-0 border-l-2 border-dashed border-muted-foreground"
                    style={{ left: percent(reference.value) }}
                  />
                ) : null}
                {row.low !== undefined && row.high !== undefined ? (
                  <span
                    className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-foreground"
                    style={{ left: percent(row.low), width: `${((row.high - row.low) / span) * 100}%` }}
                  />
                ) : null}
                <span
                  className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background ${FILL[verdict]}`}
                  style={{ left: percent(row.value) }}
                />
              </td>
              <td className="w-[34%] py-1.5 pl-4 text-right font-bold tabular-nums sm:w-[28%]">
                {formatValue(row.value, comparison)}
                {row.low !== undefined && row.high !== undefined ? (
                  <span className="block text-[0.9rem] leading-tight font-normal text-muted-foreground">
                    {formatValue(row.low, comparison)} to {formatValue(row.high, comparison)}
                  </span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {reference ? (
        <p className="text-base text-muted-foreground">
          {reference.value === 0
            ? `The vertical line is zero: ${reference.label.toLowerCase()}.`
            : `The dashed line is ${formatValue(reference.value, comparison)}: ${reference.label.toLowerCase()}. The solid line is zero.`}
        </p>
      ) : null}
    </figure>
  )
}
