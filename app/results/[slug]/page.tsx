import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageShell } from '@/components/page-shell'
import { ChipView } from '@/components/results/chip-view'
import { IntervalChart } from '@/components/results/interval-chart'
import { VerdictLabel } from '@/components/results/verdict'
import { findResult, formatDate, RESULTS, VERDICTS } from '@/lib/results'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return RESULTS.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = findResult((await params).slug)
  if (!result) return {}
  return {
    title: result.title,
    description: `${VERDICTS[result.verdict].label}. ${result.finding}`,
    alternates: { canonical: `/results/${result.slug}` },
    openGraph: { type: 'article', title: result.title, description: result.finding, publishedTime: result.date },
  }
}

export default async function ResultPage({ params }: Props) {
  const result = findResult((await params).slug)
  if (!result) notFound()

  const index = RESULTS.indexOf(result)
  const newer = RESULTS[index - 1]
  const older = RESULTS[index + 1]
  const mapped = result.placements.length > 0
  const facts = [
    { term: 'Record date', value: formatDate(result.date) },
    { term: 'Ran on', value: result.machine },
    ...(result.shots === null ? [] : [{ term: 'Shots', value: result.shots.toLocaleString('en-US') }]),
    ...(result.qpuSeconds === undefined
      ? []
      : [{ term: 'Processor time', value: `${result.qpuSeconds.toLocaleString('en-US')} seconds` }]),
    { term: 'Lab code', value: result.code },
  ]

  return (
    <article>
      <PageShell className="flex flex-col gap-8 pb-12">
        <p>
          <Link href="/results" className="link">
            All results
          </Link>
        </p>
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <div className="flex flex-col gap-5">
            <VerdictLabel verdict={result.verdict} className="text-xl" />
            <h1 className="page-title max-w-[24ch]">{result.title}</h1>
            <p className="measure text-xl leading-relaxed text-muted-foreground">{result.question}</p>
            <p className="measure text-xl leading-relaxed">{result.finding}</p>
          </div>
          <dl className="flex flex-col gap-3 self-end border-t border-border pt-4 text-base">
            {facts.map((fact) => (
              <div key={fact.term} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-3">
                <dt className="text-muted-foreground">{fact.term}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </PageShell>

      {mapped ? (
        <section aria-label="Qubits used" className="plate">
          <div className="mx-auto w-full max-w-[50rem] px-5 py-10 md:px-8">
            <ChipView placements={result.placements} verdict={result.verdict} />
          </div>
        </section>
      ) : null}

      <PageShell className="grid gap-x-16 gap-y-12 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-9">
          <section aria-labelledby="limits-heading" className="measure flex flex-col gap-2">
            <h2 id="limits-heading" className="section-title">
              What this does not show
            </h2>
            <p>{result.limits}</p>
          </section>
          <section aria-labelledby="sources-heading" className="flex flex-col gap-2">
            <h2 id="sources-heading" className="section-title">
              Data and records
            </h2>
            <ul className="flex flex-col gap-1.5">
              {result.sources.map((source) => (
                <li key={source.href}>
                  <a href={source.href} className="link">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            {mapped ? (
              <details className="mt-3">
                <summary className="cursor-pointer">Physical qubit numbers</summary>
                <ul className="mt-2 flex flex-col gap-2 text-base">
                  {result.placements.map((placement) => (
                    <li key={placement.device}>
                      <span className="font-mono">{placement.device}</span>, {placement.label}:{' '}
                      {placement.patches.map((patch) => patch.join(', ')).join('; ')}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            {result.jobs.length > 0 ? (
              <details className={mapped ? undefined : 'mt-3'}>
                <summary className="cursor-pointer">
                  IBM Quantum job {result.jobs.length === 1 ? 'ID' : `IDs (${result.jobs.length})`}
                </summary>
                <ul className="mt-2 flex flex-col gap-1 font-mono text-base break-all">
                  {result.jobs.map((job) => (
                    <li key={job}>{job}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </section>
        </div>
        {result.comparison ? <IntervalChart comparison={result.comparison} verdict={result.verdict} /> : null}
      </PageShell>

      <nav aria-label="Other results" className="border-t border-border">
        <div className="mx-auto grid w-full max-w-[84rem] gap-8 px-5 py-8 md:grid-cols-2 md:px-8">
          {[
            { label: 'Next newer', target: newer },
            { label: 'Next older', target: older },
          ].map(({ label, target }) =>
            target ? (
              <Link key={label} href={`/results/${target.slug}`} className="group flex max-w-[44ch] flex-col">
                <span className="text-base text-muted-foreground">{label}</span>
                <span className="font-bold group-hover:underline">{target.title}</span>
              </Link>
            ) : (
              <span key={label} />
            ),
          )}
        </div>
      </nav>
    </article>
  )
}
