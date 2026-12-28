import type { Metadata } from 'next'

import { ConnectionBanner } from '@/components/mission-control/connection-banner'
import { LiveStatusPanel } from '@/components/mission/live-status'
import { LoopbackNodeProvider } from '@/components/mission/loopback-context'
import { MissionOverview } from '@/components/mission/mission-overview'
import { ResearchView } from '@/components/mission/research-view'
import { WorkspaceLauncher } from '@/components/mission/workspace-launcher'
import { PageIntro, PageShell } from '@/components/page-shell'
import { NodePairingPanel } from '@/components/pairing/node-pairing-panel'
import { Clock } from '@/components/start/clock'
import { QuickLinks } from '@/components/start/quick-links'
import { SearchBar } from '@/components/start/search-bar'
import { WorkstationCard } from '@/components/start/workstation-card'

export const metadata: Metadata = {
  title: 'Operator workbench',
  description: 'A private workspace that keeps its projects and notes in this browser.',
  alternates: { canonical: '/workbench' },
  robots: { index: false },
}

export default function WorkbenchPage() {
  return (
    <PageShell className="flex flex-col gap-12">
      <PageIntro title="Operator workbench">
        <p>
          A working page for the person who runs the lab. Projects and notes are stored in this browser only, and the
          machine panels stay empty unless the OSIRIS tools are running on the same computer.
        </p>
      </PageIntro>

      <section
        aria-label="Time and search"
        className="grid gap-6 lg:grid-cols-[minmax(0,17rem)_1fr] lg:items-end lg:gap-10"
      >
        <Clock />
        <SearchBar />
      </section>

      <MissionOverview />

      <ConnectionBanner />
      <NodePairingPanel />

      <LoopbackNodeProvider>
        <section aria-labelledby="live-heading">
          <h2 id="live-heading" className="mb-3 text-xl font-bold">
            This computer
          </h2>
          <LiveStatusPanel />
        </section>

        <WorkspaceLauncher />
        <QuickLinks />
        <WorkstationCard />
      </LoopbackNodeProvider>

      <ResearchView />
    </PageShell>
  )
}
