import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageShell } from '@/components/page-shell'
import { SystemPortfolio } from '@/components/systems/system-portfolio'
import { cms } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Systems map',
  description:
    'How the lab’s workstation, phone and software fit together, how evidence is labelled, and which capabilities are still open.',
  alternates: { canonical: '/systems' },
}

export default async function SystemsPage() {
  const entry = await cms.getEntry('systems', 'osiris-control-room')
  if (!entry || entry.data.status !== 'published') notFound()

  return (
    <PageShell>
      <SystemPortfolio content={entry.data} />
    </PageShell>
  )
}
