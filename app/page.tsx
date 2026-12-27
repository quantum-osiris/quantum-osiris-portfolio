import type { Metadata } from 'next'

import { AndroidDownloadStrip } from '@/components/android-hub/android-download-strip'
import { DigitalLabHome } from '@/components/lab/digital-lab-home'
import { LiveStatusPanel } from '@/components/mission/live-status'
import { NodePairingPanel } from '@/components/pairing/node-pairing-panel'
import { LoopbackNodeProvider } from '@/components/mission/loopback-context'
import { MissionOverview } from '@/components/mission/mission-overview'
import { WorkspaceLauncher } from '@/components/mission/workspace-launcher'
import { HardwareBenchmarksSection } from '@/components/portfolio/hardware-benchmarks'
import { HorusConsolidationSection } from '@/components/portfolio/horus-consolidation-section'
import { PortfolioHero } from '@/components/portfolio/portfolio-hero'
import { RuntimePillarsSection } from '@/components/portfolio/runtime-pillars-section'
import { ScopedNullsSection } from '@/components/portfolio/scoped-nulls-section'
import { SystemsContextSection } from '@/components/portfolio/systems-context-section'
import { ZenodoProvenanceSection } from '@/components/portfolio/zenodo-provenance-explorer'
import { Clock } from '@/components/start/clock'
import { QuickLinks } from '@/components/start/quick-links'
import { SearchBar } from '@/components/start/search-bar'
import { WorkstationCard } from '@/components/start/workstation-card'
import { currentPublicEnv, resolveReleaseCards } from '@/lib/android-hub-data'

export const metadata: Metadata = {
  title: 'Digital Lab · Projects, Notes & Workbench',
  description:
    'Explore the Quantum OSIRIS project map, evidence-led lab notes, and active systems engineering workbench.',
  alternates: { canonical: '/' },
}

export default function HomePage() {
  const androidReleases = resolveReleaseCards(currentPublicEnv())

  return (
    <>
      <DigitalLabHome />
      <div className="flex flex-col gap-16">
        <PortfolioHero />

        <HardwareBenchmarksSection />

        <ZenodoProvenanceSection />

        <ScopedNullsSection />

        <RuntimePillarsSection />

        <HorusConsolidationSection />

        <AndroidDownloadStrip cards={androidReleases} />

        <SystemsContextSection />

        <section
          id="mission-control"
          aria-labelledby="mission-control-heading"
          className="scroll-mt-8 flex flex-col gap-10 border-t border-border pt-12"
        >
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">
              Operator Console · Local Browser Ledger &amp; Loopback Node
            </p>
            <h2 id="mission-control-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Workstation Mission Control
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Interactive project, hypothesis, and SHA-256 hash-chained activity workspace stored locally in this browser.
              A static, manifest-backed evaluator archive is shown by default; loopback telemetry from a local OSIRIS node
              is strictly opt-in.
            </p>
          </div>

          <section
            aria-label="Time and search"
            className="grid gap-6 lg:grid-cols-[minmax(0,17rem)_1fr] lg:items-end lg:gap-10"
          >
            <Clock />
            <SearchBar />
          </section>

          <MissionOverview />

          <NodePairingPanel />

        <LoopbackNodeProvider>
            <section aria-label="Workstation telemetry">
              <h3 className="mb-3 text-base font-semibold text-foreground">Workstation telemetry</h3>
              <LiveStatusPanel />
            </section>

            <WorkspaceLauncher />
            <QuickLinks />
            <WorkstationCard />
          </LoopbackNodeProvider>
        </section>
      </div>
    </>
  )
}
