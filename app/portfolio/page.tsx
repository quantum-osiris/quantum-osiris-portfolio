import type { Metadata } from 'next'

import { LiveStatusPanel } from '@/components/mission/live-status'
import { MissionOverview } from '@/components/mission/mission-overview'
import { WorkspaceLauncher } from '@/components/mission/workspace-launcher'
import { OpenSourceRepoHub } from '@/components/oss/open-source-repo-hub'
import { HardwareBenchmarksSection } from '@/components/portfolio/hardware-benchmarks'
import { PortfolioHero } from '@/components/portfolio/portfolio-hero'
import { RuntimePillarsSection } from '@/components/portfolio/runtime-pillars-section'
import { ScopedNullsSection } from '@/components/portfolio/scoped-nulls-section'
import { SystemsContextSection } from '@/components/portfolio/systems-context-section'
import { ZenodoProvenanceSection } from '@/components/portfolio/zenodo-provenance-explorer'
import { Clock } from '@/components/start/clock'
import { QuickLinks } from '@/components/start/quick-links'
import { SearchBar } from '@/components/start/search-bar'
import { WorkstationCard } from '@/components/start/workstation-card'

export const metadata: Metadata = {
  title: 'Evidence Portfolio · Benchmarks, Audits & Runtime',
  description:
    'Deep technical portfolio of quantum hardware benchmarks, forensic audits, OSIRIS runtime governance, and DNA-Lang compilation.',
  alternates: { canonical: '/portfolio' },
}

export default function Page() {
  return (
    <div className="flex flex-col gap-16">
      <PortfolioHero />

      <HardwareBenchmarksSection />

      <ZenodoProvenanceSection />

      <ScopedNullsSection />

      <RuntimePillarsSection />

      <SystemsContextSection />

      <div className="border-t border-border pt-12">
        <OpenSourceRepoHub />
      </div>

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
            Interactive project, hypothesis, and SHA-256 hash-chained activity workspace stored locally in this browser,
            paired with read-only loopback status from the local OSIRIS engineering node.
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

        <section aria-label="Live workstation status">
          <h3 className="mb-3 text-base font-semibold text-foreground">Live workstation view</h3>
          <LiveStatusPanel />
        </section>

        <WorkspaceLauncher />
        <QuickLinks />
        <WorkstationCard />
      </section>
    </div>
  )
}
