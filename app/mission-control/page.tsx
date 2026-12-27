import type { Metadata } from 'next'

import { ConnectionBanner } from '@/components/mission-control/connection-banner'
import { DonePipeline } from '@/components/mission-control/done-pipeline'
import { MissionControlBoard } from '@/components/mission-control/mission-control-board'

export const metadata: Metadata = {
  title: 'Mission Control · Agile Program Board',
  description:
    'Agile Project Management & Systems Engineering Program Board for the HORUS / OSIRIS ecosystem: epics, sprint kanban, P0–P2 priority matrix, and cryptographic definition-of-done gates. Renders in Public Snapshot Mode without a local daemon.',
  alternates: { canonical: '/mission-control' },
}

export default function MissionControlPage() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Agile Defense Systems LLC · CSEP / OCCR Governance
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance sm:text-3xl">
          Mission Control — Agile Project Management &amp; Systems Engineering Program Board
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Inspectable program state for the HORUS / OSIRIS ecosystem: epics, sprint kanban, work packages, and the
          P0–P2 priority matrix, backed by a deterministic static ledger committed to this repository. A live local
          HORUS daemon overlay is strictly opt-in.
        </p>
      </div>

      <ConnectionBanner />

      <MissionControlBoard />

      <DonePipeline />
    </div>
  )
}
