import type { Metadata } from 'next'
import Link from 'next/link'

import { PageIntro, PageShell } from '@/components/page-shell'
import { ResultsLedger } from '@/components/results/ledger'
import { VerdictLabel } from '@/components/results/verdict'
import { FORENSIC_AUDITS, HERON_CAMPAIGNS, OSIRIS_V530_DATASET, ZENODO_DEPOSITS } from '@/lib/portfolio-data'
import { formatDate, RESULTS, VERDICTS } from '@/lib/results'
import type { Verdict } from '@/lib/results'

export const metadata: Metadata = {
  title: 'Results',
  description:
    'Every experiment in the ledger with its verdict: what was asked, what was measured on IBM quantum processors, and what the result does not show.',
  alternates: { canonical: '/results' },
}

const KIND = {
  hardware: 'Hardware study',
  dataset: 'Dataset',
  'forensic-errata': 'Correction',
  software: 'Software',
  'theory-qec': 'Theory',
} as const

const HASHES = [
  ...HERON_CAMPAIGNS.map(({ code, doi, doiUrl, digests }) => ({ name: code, doi, doiUrl, digests })),
  { name: OSIRIS_V530_DATASET.version, doi: OSIRIS_V530_DATASET.doi, doiUrl: OSIRIS_V530_DATASET.doiUrl, digests: OSIRIS_V530_DATASET.digests },
  ...FORENSIC_AUDITS.flatMap(({ id, doi, doiUrl, digests }) => (doi && doiUrl ? [{ name: id, doi, doiUrl, digests }] : [])),
].filter((entry) => entry.digests.length > 0)

export default function ResultsPage() {
  const rows = RESULTS.map(({ slug, title, verdict, finding, date, machine, topic }) => ({
    slug,
    title,
    verdict,
    finding,
    date,
    machine,
    topic,
  }))
  const publications = [...ZENODO_DEPOSITS].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn))

  return (
    <PageShell className="flex flex-col gap-16">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <PageIntro title="Results">
          <p>
            Each entry says what was asked, what came back and what it does not show. The verdict compares the
            measurement with the prediction made beforehand, so a refuted entry is a finished experiment.
          </p>
          <p>
            None of these results shows a quantum advantage. They are small tests of how current processors behave.
          </p>
        </PageIntro>
        <dl className="flex flex-col gap-2.5 self-end text-base">
          {(Object.keys(VERDICTS) as Verdict[]).map((verdict) => (
            <div key={verdict} className="grid grid-cols-[10.5rem_minmax(0,1fr)] gap-x-3">
              <dt>
                <VerdictLabel verdict={verdict} />
              </dt>
              <dd className="leading-snug text-muted-foreground">{VERDICTS[verdict].meaning}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section aria-labelledby="ledger-heading">
        <h2 id="ledger-heading" className="sr-only">
          Experiments
        </h2>
        <ResultsLedger results={rows} />
      </section>

      <section id="publications" aria-labelledby="publications-heading" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 id="publications-heading" className="section-title">
            Published records
          </h2>
          <p className="measure text-muted-foreground">
            Papers, datasets and software deposited on Zenodo, newest first. Zenodo gives each record a permanent
            address but does not review it. None of these has been through journal peer review. Records that replaced an
            earlier claim are listed under{' '}
            <Link href="/corrections" className="link">
              Corrections
            </Link>
            .
          </p>
        </div>
        <ol className="border-t border-border">
          {publications.map((record) => (
            <li
              key={record.recordId}
              className="grid gap-x-10 gap-y-1 border-b border-border py-4 md:grid-cols-[11rem_minmax(0,1fr)_auto]"
            >
              <div className="text-base text-muted-foreground">
                <time dateTime={record.publishedOn} className="block">
                  {formatDate(record.publishedOn)}
                </time>
                {KIND[record.category]}
              </div>
              <div>
                <h3 className="leading-snug font-bold">{record.title}</h3>
                <p className="measure text-base text-muted-foreground">{record.scopeNote}</p>
              </div>
              <a href={record.doiUrl} className="link font-mono text-base md:text-right">
                {record.doi}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section id="file-hashes" aria-labelledby="hashes-heading" className="flex flex-col gap-4">
        <h2 id="hashes-heading" className="section-title">
          Check a downloaded file
        </h2>
        <p className="measure">
          Compare the SHA-256 of your copy with the one here. On Linux or macOS, run{' '}
          <code className="font-mono">sha256sum</code> or <code className="font-mono">shasum -a 256</code> on the file.
        </p>
        <details>
          <summary className="cursor-pointer font-bold">
            Show hashes for {HASHES.reduce((sum, entry) => sum + entry.digests.length, 0)} files
          </summary>
          <div className="mt-4 flex flex-col gap-6">
            {HASHES.map((entry) => (
              <div key={entry.name}>
                <h3 className="font-bold">
                  <a href={entry.doiUrl} className="link">
                    {entry.doi}
                  </a>
                </h3>
                <dl className="mt-1 text-base">
                  {entry.digests.map((digest) => (
                    <div key={digest.sha256} className="border-b border-border py-2 lg:flex lg:gap-6">
                      <dt className="lg:w-[26rem] lg:shrink-0">{digest.label}</dt>
                      <dd className="font-mono break-all text-muted-foreground">{digest.sha256}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </details>
      </section>
    </PageShell>
  )
}
