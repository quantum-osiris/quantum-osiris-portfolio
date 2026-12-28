import type { Metadata } from 'next'

import { DonePipeline } from '@/components/mission-control/done-pipeline'
import { MissionControlBoard } from '@/components/mission-control/mission-control-board'
import { PageIntro, PageShell } from '@/components/page-shell'

export const metadata: Metadata = {
  title: 'Program board',
  description: 'Engineering work in progress on HORUS, Quantum Agent Lab and the OSIRIS tools, and the checks each piece must pass.',
  alternates: { canonical: '/mission-control' },
}

export default function MissionControlPage() {
  return (
    <PageShell className="flex flex-col gap-12">
      <PageIntro title="Program board">
        <p>
          Engineering work across HORUS, Quantum Agent Lab and the OSIRIS tools. The board is a file in this site’s
          repository, updated by hand, so it can lag behind the code.
        </p>
      </PageIntro>
      <MissionControlBoard />
      <DonePipeline />
    </PageShell>
  )
}
