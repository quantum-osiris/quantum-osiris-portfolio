'use client'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import type { RunResult } from '@/lib/dnalang/run'
import { CircuitDiagram } from './circuit-diagram'

const MAX_ROWS = 16
const plural = (count: number, word: string) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`

function saveReceipt(result: RunResult) {
  const url = URL.createObjectURL(new Blob([`${JSON.stringify(result.receipt, null, 2)}\n`], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${result.organism}-seed-${result.request.seed}-receipt.json`
  link.click()
  URL.revokeObjectURL(url)
}

function Counts({ result }: { result: RunResult }) {
  const { shots, seed } = result.request
  const rows = result.outcomes.slice(0, MAX_ROWS)
  const most = Math.max(...result.outcomes.map((row) => Math.max(row.count / shots, row.probability)))
  const hidden = result.outcomes.length - rows.length
  const scale = (fraction: number) => `${(fraction / most) * 100}%`
  return (
    <div className="flex flex-col gap-3">
      <p className="text-base text-muted-foreground">
        {plural(shots, 'shot')} with seed {seed}. Bars are the counts and the line marks the exact probability.
      </p>
      <table className="w-full">
        <caption className="sr-only">Measured outcomes, most likely first</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Outcome</th>
            <th scope="col">Chart</th>
            <th scope="col">Count</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.bits}>
              <th scope="row" className="w-px py-1 pr-4 text-left font-mono font-normal">
                {row.bits}
              </th>
              <td className="relative" aria-hidden="true">
                <span
                  className="absolute top-1/2 left-0 h-5 -translate-y-1/2 bg-primary"
                  style={{ width: scale(row.count / shots) }}
                />
                <span
                  className="absolute top-1/2 h-7 w-0.5 -translate-y-1/2 bg-foreground"
                  style={{ left: scale(row.probability) }}
                />
              </td>
              <td className="w-px py-1 pl-4 text-right whitespace-nowrap tabular-nums">
                {row.count.toLocaleString('en-US')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {hidden > 0 ? (
        <p className="text-base text-muted-foreground">
          {plural(hidden, 'less likely outcome')} not drawn. The receipt lists every outcome that was counted.
        </p>
      ) : null}
    </div>
  )
}

export function RunOutput({ result }: { result: RunResult }) {
  const { diagram, receipt, qasm, warnings } = result
  const summary = `${result.organism}: ${plural(result.qubits, 'qubit')}, ${plural(result.operations, 'operation')}, depth ${result.depth}`
  return (
    <div className="flex flex-col gap-9">
      {warnings.length > 0 ? (
        <div className="border-l-4 border-partial pl-4">
          <h3 className="font-bold">The compiler has {plural(warnings.length, 'warning')}</h3>
          <ul>
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section aria-labelledby="circuit-heading" className="flex min-w-0 flex-col gap-3">
        <h3 id="circuit-heading" className="text-xl font-bold">
          Circuit
        </h3>
        <p className="text-base text-muted-foreground">{summary}.</p>
        {diagram ? (
          <CircuitDiagram diagram={diagram} summary={`Circuit drawing. ${summary}.`} />
        ) : (
          <p>This circuit is too large to draw. The OpenQASM below has all of it.</p>
        )}
      </section>

      <section aria-labelledby="counts-heading" className="flex flex-col gap-3">
        <h3 id="counts-heading" className="text-xl font-bold">
          Simulated counts
        </h3>
        {result.simulationProblem ? <p>{result.simulationProblem}</p> : <Counts result={result} />}
      </section>

      <section aria-labelledby="qasm-heading" className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h3 id="qasm-heading" className="text-xl font-bold">
            OpenQASM 3
          </h3>
          {qasm ? <CopyButton value={qasm} label="OpenQASM" /> : null}
        </div>
        {qasm ? (
          <pre
            tabIndex={0}
            aria-label="OpenQASM 3 output"
            className="max-h-72 overflow-auto border border-border bg-card p-4 font-mono text-[0.9375rem] leading-relaxed"
          >
            {qasm}
          </pre>
        ) : (
          <p>{result.qasmProblem}</p>
        )}
      </section>

      {receipt ? (
        <section aria-labelledby="receipt-heading" className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <h3 id="receipt-heading" className="text-xl font-bold">
              Receipt
            </h3>
            <Button type="button" variant="outline" onClick={() => saveReceipt(result)}>
              Save receipt
            </Button>
          </div>
          <p>
            Run the same program with the same shots and seed, and this hash comes out the same. It records a calculation
            made in your browser, not a run on a quantum computer.
          </p>
          <dl className="grid gap-x-6 gap-y-2 text-base sm:grid-cols-[6.5rem_minmax(0,1fr)]">
            {[
              ['Receipt', receipt.receipt_sha256],
              ['Program', receipt.source_sha256],
              ['Circuit', receipt.circuit_sha256],
              ['Compiler', `dnalang-core ${receipt.compiler.version}, ${receipt.compiler.commit}`],
            ].map(([term, value]) => (
              <div key={term} className="contents">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="font-mono break-all">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  )
}
