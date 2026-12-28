import type { Metadata } from 'next'
import Link from 'next/link'

import { PageIntro, PageShell } from '@/components/page-shell'
import { RESULTS } from '@/lib/results'
import { AGENT_LAB_URL, CONTACT_EMAIL, GITHUB_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Who runs Quantum OSIRIS, how the experiments are done, and how to get in touch. Agile Defense Systems LLC, Lexington, Kentucky.',
  alternates: { canonical: '/about' },
}

const METHOD = [
  {
    title: 'Write the prediction down',
    text: 'The circuits, the analysis and the pass mark are fixed first, and their hashes are committed before the job is sent.',
  },
  {
    title: 'Run the comparison in the same job',
    text: 'Processors drift within hours. Two arms of a test run interleaved in one session wherever possible, with identical arms added to measure the drift itself.',
  },
  {
    title: 'Keep what comes back',
    text: 'Raw counts, job IDs and analysis scripts go into the repository or the Zenodo record. The analysis is not retuned to rescue a result.',
  },
  {
    title: 'Publish the verdict either way',
    text: 'Nulls and refutations get the same page as successes. If a published claim turns out to be wrong, a correction is issued and linked.',
  },
]

export default function AboutPage() {
  const held = RESULTS.filter((result) => result.verdict === 'supported').length

  return (
    <PageShell className="flex flex-col gap-16">
      <PageIntro title="About">
        <p>
          Quantum OSIRIS is the independent research and software work of Devin Phillip Davis, run through Agile Defense
          Systems LLC in Lexington, Kentucky.
        </p>
      </PageIntro>

      <section aria-labelledby="method-heading">
        <h2 id="method-heading" className="section-title">
          How an experiment is run
        </h2>
        <ol className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {METHOD.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[2rem_minmax(0,1fr)]">
              <span className="text-xl font-bold text-muted-foreground tabular-nums" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold">{step.title}</h3>
                <p className="measure mt-1">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="measure mt-8">
          Of the {RESULTS.length} entries in the{' '}
          <Link href="/results" className="link">
            results ledger
          </Link>
          , {held} were supported. The work has not been through journal peer review, and most hardware findings come from
          a small number of sessions on IBM Heron r2 processors.
        </p>
      </section>

      <section id="systems-work" aria-labelledby="systems-heading" className="scroll-mt-6">
        <h2 id="systems-heading" className="section-title">
          Other work
        </h2>
        <div className="measure mt-4 flex flex-col gap-4">
          <p>
            Theory and offline work on error-correcting codes includes{' '}
            <a href="https://doi.org/10.5281/zenodo.24486938" className="link">
              a family of non-abelian qLDPC codes
            </a>{' '}
            and{' '}
            <a href="https://doi.org/10.5281/zenodo.24424726" className="link">
              a state-preparation circuit compiled for a trapped-ion machine
            </a>
            . Neither has run on trapped-ion hardware.
          </p>
          <p>
            Engineering work outside quantum computing, such as edge devices and manufacturing automation, is kept in
            separate repositories. The{' '}
            <Link href="/systems" className="link">
              systems map
            </Link>{' '}
            shows how the parts fit together, and the{' '}
            <Link href="/research" className="link">
              research plan
            </Link>{' '}
            lists what is queued.
          </p>
        </div>
      </section>

      <section aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="section-title">
          Contact
        </h2>
        <dl className="mt-6 grid max-w-[60rem] gap-x-12 gap-y-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
          <dt className="text-muted-foreground">Email</dt>
          <dd>
            <a href={`mailto:${CONTACT_EMAIL}`} className="link">
              {CONTACT_EMAIL}
            </a>
          </dd>
          <dt className="text-muted-foreground">Organisation</dt>
          <dd>Agile Defense Systems LLC, 861 Corporate Dr., Lexington, KY 40503. CAGE code 9HUP5.</dd>
          <dt className="text-muted-foreground">Code</dt>
          <dd>
            <a href={GITHUB_URL} className="link">
              github.com/quantum-osiris
            </a>
          </dd>
          <dt className="text-muted-foreground">Workbench</dt>
          <dd>
            <a href={AGENT_LAB_URL} className="link">
              quantumagentlab.com
            </a>
          </dd>
        </dl>
        <p className="measure mt-6 text-muted-foreground">
          The CAGE code identifies the company in U.S. government registers. It does not mean that any agency endorses
          this work.
        </p>
      </section>
    </PageShell>
  )
}
