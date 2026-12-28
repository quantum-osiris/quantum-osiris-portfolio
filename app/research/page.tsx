import type { Metadata } from 'next'
import Link from 'next/link'

import { PageIntro, PageShell } from '@/components/page-shell'
import { ResearchBoard } from '@/components/research/research-board'

export const metadata: Metadata = {
  title: 'Planned research',
  description:
    'The research plan: programs that are finished, running or queued, with the question, the pass mark and the evidence for each.',
  alternates: { canonical: '/research' },
}

export default function ResearchPage() {
  return (
    <PageShell className="flex flex-col gap-12">
      <PageIntro title="Planned research">
        <p>
          The working plan, including experiments that have not run. A planned entry is an intention and not a result.
          Finished work is in the{' '}
          <Link href="/results" className="link">
            results ledger
          </Link>
          .
        </p>
      </PageIntro>
      <ResearchBoard />
    </PageShell>
  )
}
