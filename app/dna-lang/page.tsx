import type { Metadata } from 'next'

import { Playground } from '@/components/dna/playground'
import { PageIntro, PageShell } from '@/components/page-shell'
import { UPSTREAM } from '@/lib/dnalang/compile'
import { EXAMPLES } from '@/lib/dnalang/examples'
import { runProgram } from '@/lib/dnalang/run'
import { MAX_ACTIVE_QUBITS } from '@/lib/dnalang/simulate'

export const metadata: Metadata = {
  title: 'DNA-Lang',
  description:
    'A small language for quantum circuits with exact timing. Write a program, compile it to OpenQASM 3 and simulate it in your browser.',
  alternates: { canonical: '/dna-lang' },
}

const WORDS = [
  ['helix', 'h', 'Hadamard gate'],
  ['bond', 'cx', 'Controlled NOT'],
  ['twist(θ)', 'rz(θ)', 'Rotation about Z'],
  ['fold(θ)', 'ry(θ)', 'Rotation about Y'],
  ['splice(θ)', 'rx(θ)', 'Rotation about X'],
  ['cleave q -> c', 'measure', 'Measurement'],
  ['wait(16us)', 'delay', 'An exact idle time'],
  ['echo(X)', 'x', 'A pulse that reverses drift'],
] as const

export default async function DnaLangPage() {
  // Computed at build time by the same code the worker runs, so the page has a result before any script loads.
  const initial = await runProgram({ source: EXAMPLES[0].source, shots: 1000, seed: 7 })

  return (
    <PageShell className="flex flex-col gap-16">
      <PageIntro title="DNA-Lang">
        <p>
          A small language for quantum circuits, written {'dna::}{::lang'} in its own source. You describe reusable genes,
          then place them on numbered qubits. Durations are exact fractions, so timing that would have to be rounded is
          refused.
        </p>
      </PageIntro>

      <section aria-labelledby="try-heading" className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 id="try-heading" className="section-title">
            Write and run a program
          </h2>
          <p className="measure text-muted-foreground">
            The compiler and simulator run in your browser. Your program is not sent anywhere. The simulator is perfect and
            noiseless, which real quantum processors are not.
          </p>
        </div>
        <Playground initial={initial} />
      </section>

      <div className="grid gap-x-16 gap-y-14 border-t border-border pt-12 lg:grid-cols-2">
        <section aria-labelledby="words-heading">
          <h2 id="words-heading" className="section-title">
            The vocabulary
          </h2>
          <p className="measure mt-2">
            The biological words are another spelling of ordinary gates. Both spellings compile to the same circuit.
          </p>
          <table className="mt-5 w-full text-left">
            <thead>
              <tr className="border-b border-input">
                <th className="py-2 pr-4">DNA-Lang</th>
                <th className="py-2 pr-4">Gate</th>
                <th className="py-2">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {WORDS.map(([word, gate, meaning]) => (
                <tr key={word} className="border-b border-border">
                  <th scope="row" className="py-2 pr-4 font-mono font-normal whitespace-nowrap">
                    {word}
                  </th>
                  <td className="py-2 pr-4 font-mono whitespace-nowrap">{gate}</td>
                  <td className="py-2">{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section aria-labelledby="limits-heading" className="measure flex flex-col gap-4">
          <h2 id="limits-heading" className="section-title">
            What runs here
          </h2>
          <p>
            This page is a port of version {UPSTREAM.version} of the{' '}
            <a href={UPSTREAM.repository} className="link">
              Python compiler
            </a>
            . It is tested on every circuit program in that repository and gives the same circuit hash and the same
            OpenQASM for each one.
          </p>
          <p>
            The simulator handles up to {MAX_ACTIVE_QUBITS} qubits in use. Larger programs still compile. The rule and
            regulator genes in the Python version are not supported here, and the page says so when it meets one.
          </p>
          <p>
            The Python package can also search over families of circuits and send jobs to IBM Quantum with your own account.
            This page cannot do either.
          </p>
        </section>
      </div>
    </PageShell>
  )
}
