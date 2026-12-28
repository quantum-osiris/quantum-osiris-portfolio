import type { Metadata } from 'next'
import Link from 'next/link'

import { LegacyHashRedirect } from '@/components/legacy-hash-redirect'
import { ChipExplorer } from '@/components/results/chip-explorer'
import { cms } from '@/lib/cms'
import { CORRECTIONS } from '@/lib/corrections'
import { formatDate, MAPPED_RESULTS } from '@/lib/results'
import { CONTACT_EMAIL, GITHUB_URL, SITE_URL } from '@/lib/site'
import { PRODUCTS } from '@/lib/software'

export const metadata: Metadata = { alternates: { canonical: '/' } }
// The notes come from the CMS, so the page is rebuilt from time to time.
export const revalidate = 3600

const LESSONS = [
  {
    title: 'The good spots on a chip move',
    text: 'A 40-qubit path that won by 10.5 points lost by 4.3 four days later. One of its qubits had started misreading, and the published figures did not show it.',
    links: [
      { href: '/results/best-qubits-became-worst', label: 'The reversal' },
      { href: '/results/echo-probe-ranking', label: 'A probe that helps a little' },
    ],
  },
  {
    title: 'Longer repetition codes help, on a good chain',
    text: 'On ibm_kingston the error fell more than threefold at each step from distance 3 to 7. On ibm_fez a day later, pulses added to protect a code of the same length made its error worse.',
    links: [
      { href: '/results/distance-7-repetition-kingston', label: 'Distance 7 on ibm_kingston' },
      { href: '/results/decoupling-made-errors-worse', label: 'The adverse run on ibm_fez' },
    ],
  },
  {
    title: 'Plain protection beat clever protection',
    text: 'Staggered pulses kept idle qubits alive. Evolved pulse sequences, a special angle and an error-detecting code added nothing that could be measured.',
    links: [
      { href: '/results/evolved-pulse-sequences', label: 'Evolved sequences' },
      { href: '/results/tetrahedral-angle', label: 'The special angle' },
      { href: '/results/encoding-or-decoupling', label: 'The code' },
    ],
  },
]

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#site`,
      url: SITE_URL,
      name: 'Quantum OSIRIS',
      publisher: { '@id': `${SITE_URL}/#org` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: 'Agile Defense Systems LLC',
      url: SITE_URL,
      email: CONTACT_EMAIL,
      sameAs: [GITHUB_URL],
      founder: { '@type': 'Person', name: 'Devin Phillip Davis' },
      address: { '@type': 'PostalAddress', addressLocality: 'Lexington', addressRegion: 'KY', addressCountry: 'US' },
    },
  ],
}

export default async function HomePage() {
  const notes = await cms.getEntries('labNotes')
  const published = notes
    .filter((note) => note.data.status === 'published')
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))
  const mapped = MAPPED_RESULTS.map(({ slug, title, verdict, question, finding, placements }) => ({
    slug,
    title,
    verdict,
    question,
    finding,
    placements,
  }))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <LegacyHashRedirect />
      <section aria-labelledby="home-heading" className="plate">
        <ChipExplorer
          results={mapped}
          initial="best-qubits-became-worst"
          heading={
            <div className="flex flex-col gap-5">
              <h1
                id="home-heading"
                className="max-w-[13ch] text-[2.6rem] leading-[1.04] font-extrabold tracking-[-0.03em] sm:text-6xl lg:text-[4.25rem]"
              >
                Quantum experiments, with the failures left in
              </h1>
              <p className="max-w-[46ch] text-xl leading-snug text-plate-muted">
                Tests on IBM’s 156-qubit processors, with the predictions written down first and every outcome
                published, including the ones that went the wrong way.
              </p>
            </div>
          }
        />
      </section>

      <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-20 px-5 py-16 md:px-8 md:py-20">
        <section aria-labelledby="lessons-heading">
          <h2 id="lessons-heading" className="section-title">
            What the runs add up to so far
          </h2>
          <div className="mt-8 grid gap-10 md:grid-cols-3">
            {LESSONS.map((lesson) => (
              <div key={lesson.title} className="flex flex-col gap-3">
                <h3 className="text-xl leading-snug font-bold">{lesson.title}</h3>
                <p>{lesson.text}</p>
                <ul className="flex flex-col gap-1">
                  {lesson.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="link">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-10 text-lg">
            <Link href="/results" className="link font-bold">
              See all results
            </Link>
          </p>
        </section>

        <section aria-labelledby="withdrawn-heading">
          <h2 id="withdrawn-heading" className="section-title">
            Claims made here that turned out to be wrong
          </h2>
          <dl className="mt-6 border-t border-border">
            {CORRECTIONS.slice(0, 3).map((correction) => (
              <div key={correction.slug} className="grid gap-x-12 gap-y-1.5 border-b border-border py-5 md:grid-cols-2">
                <dt className="measure">
                  <s className="decoration-refuted decoration-1">{correction.claimed}</s>
                </dt>
                <dd className="measure font-bold">{correction.now}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">
            <Link href="/corrections" className="link font-bold">
              Read what went wrong in each case
            </Link>
          </p>
        </section>

        <section aria-labelledby="software-heading">
          <h2 id="software-heading" className="section-title">
            Tools built for this work
          </h2>
          <ul className="mt-8 grid gap-x-12 gap-y-9 md:grid-cols-2">
            {PRODUCTS.slice(0, 4).map((product) => (
              <li key={product.id} className="flex flex-col gap-2">
                <h3 className="text-xl font-bold">
                  <Link href={`/software#${product.id}`} className="hover:underline">
                    {product.name}
                  </Link>
                </h3>
                <p className="measure">{product.summary}</p>
                <p>
                  <a href={product.links[0].href} className="link">
                    {product.links[0].label}
                  </a>
                </p>
              </li>
            ))}
          </ul>
        </section>

        {published.length > 0 ? (
          <section aria-labelledby="notes-heading">
            <h2 id="notes-heading" className="section-title">
              Notes on method
            </h2>
            <ul className="mt-6 border-t border-border">
              {published.slice(0, 3).map((note) => (
                <li
                  key={note.slug}
                  data-note={note.slug}
                  className="grid gap-x-10 gap-y-1 border-b border-border py-5 md:grid-cols-[11rem_minmax(0,1fr)]"
                >
                  <time dateTime={String(note.data.date)} className="text-base text-muted-foreground">
                    {formatDate(String(note.data.date).slice(0, 10))}
                  </time>
                  <div>
                    <h3 className="text-lg font-bold">
                      <Link href={`/notes#${note.slug}`} className="hover:underline">
                        {note.data.title}
                      </Link>
                    </h3>
                    <p className="measure">{note.data.excerpt}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  )
}
