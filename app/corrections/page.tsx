import type { Metadata } from 'next'
import Link from 'next/link'

import { PageIntro, PageShell } from '@/components/page-shell'
import { CORRECTIONS, SITE_CORRECTIONS } from '@/lib/corrections'
import { formatDate, RESULTS } from '@/lib/results'

export const metadata: Metadata = {
  title: 'Corrections',
  description:
    'Claims published by Quantum OSIRIS that were later withdrawn, refuted or corrected, with the reason and both records.',
  alternates: { canonical: '/corrections' },
}

export default function CorrectionsPage() {
  const refuted = RESULTS.filter((result) => result.verdict === 'refuted').length
  const corrections = [...CORRECTIONS].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <PageShell className="flex flex-col gap-16">
      <PageIntro title="Corrections">
        <p>
          These claims were published under this name and were wrong. The original records stay online, and each entry
          links the record that corrects it.
        </p>
        <p>
          Experiments that failed as designed are not corrections. The{' '}
          <Link href="/results" className="link">
            results ledger
          </Link>{' '}
          holds {refuted} refuted predictions beside the ones that held.
        </p>
      </PageIntro>

      <section aria-labelledby="claims-heading">
        <h2 id="claims-heading" className="section-title">
          Research claims
        </h2>
        <ol className="mt-6 border-t border-border">
          {corrections.map((correction) => (
            <li
              key={correction.slug}
              id={correction.slug}
              className="grid scroll-mt-6 gap-x-10 gap-y-3 border-b border-border py-8 md:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <time dateTime={correction.date} className="text-base text-muted-foreground">
                {formatDate(correction.date)}
              </time>
              <div className="flex flex-col gap-3">
                <h3 className="measure text-xl leading-snug font-normal">
                  <span className="sr-only">Claimed: </span>
                  <s className="decoration-refuted decoration-1">{correction.claimed}</s>
                </h3>
                <p className="measure text-xl leading-snug font-bold">{correction.now}</p>
                <p className="measure">{correction.why}</p>
                <ul className="flex flex-wrap gap-x-6 gap-y-1">
                  {correction.correction ? (
                    <li>
                      <a href={correction.correction.href} className="link">
                        Correction, {correction.correction.label}
                      </a>
                    </li>
                  ) : null}
                  {correction.original ? (
                    <li>
                      <a href={correction.original.href} className="link">
                        Original, {correction.original.label}
                      </a>
                    </li>
                  ) : null}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="site-heading">
        <h2 id="site-heading" className="section-title">
          Mistakes on this website
        </h2>
        <ol className="mt-6 border-t border-border">
          {SITE_CORRECTIONS.map((correction) => (
            <li
              key={correction.said}
              className="grid gap-x-10 gap-y-2 border-b border-border py-6 md:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <time dateTime={correction.date} className="text-base text-muted-foreground">
                {formatDate(correction.date)}
              </time>
              <div className="measure flex flex-col gap-1.5">
                <p>
                  <span className="sr-only">Said: </span>
                  <s className="decoration-refuted decoration-1">{correction.said}</s>
                </p>
                <p>{correction.now}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </PageShell>
  )
}
