import type { Metadata } from 'next'
import Link from 'next/link'

import { OpenSourceRepoHub } from '@/components/oss/open-source-repo-hub'
import { PageIntro, PageShell } from '@/components/page-shell'
import { PRODUCTS } from '@/lib/software'

export const metadata: Metadata = {
  title: 'Software',
  description:
    'Quantum Agent Lab, HORUS, DNA-Lang and the OSIRIS research tools: what each one does today, its limits, and its source.',
  alternates: { canonical: '/software' },
}
export const revalidate = 900

export default function SoftwarePage() {
  return (
    <PageShell className="flex flex-col gap-20">
      <PageIntro title="Software">
        <p>The tools behind the experiments. Each entry says what works today and where it stops.</p>
      </PageIntro>

      <div className="border-t border-border">
        {PRODUCTS.map((product) => (
          <section
            key={product.id}
            id={product.id}
            aria-labelledby={`${product.id}-heading`}
            className="grid scroll-mt-4 gap-x-16 gap-y-5 border-b border-border py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          >
            <div className="flex flex-col gap-3">
              <h2 id={`${product.id}-heading`} className="section-title">
                {product.name}
              </h2>
              <p className="max-w-[44ch] text-xl leading-snug">{product.summary}</p>
              <ul className="mt-1 flex flex-col gap-1.5">
                {product.links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith('/') ? (
                      <Link href={link.href} className="link">
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className="link">
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="measure flex flex-col gap-4">
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-muted-foreground">
                {product.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p className="text-muted-foreground">{product.limit}</p>
            </div>
          </section>
        ))}
      </div>

      <OpenSourceRepoHub />
    </PageShell>
  )
}
