import { LiveStatusPanel } from '@/components/mission/live-status'
import { MissionOverview } from '@/components/mission/mission-overview'
import { WorkspaceLauncher } from '@/components/mission/workspace-launcher'
import { Clock } from '@/components/start/clock'
import { QuickLinks } from '@/components/start/quick-links'
import { SearchBar } from '@/components/start/search-bar'
import { WorkstationCard } from '@/components/start/workstation-card'

export default function Page() {
  return (
    <div className="flex flex-col gap-12">
      <h1 className="sr-only">Mission control</h1>
      <section
        aria-label="Time and search"
        className="grid gap-6 lg:grid-cols-[minmax(0,17rem)_1fr] lg:items-end lg:gap-10"
      >
        <Clock />
        <SearchBar />
      </section>

      <MissionOverview />
      <section aria-label="Live workstation status">
        <h2 className="mb-3 text-lg font-semibold">Live workstation view</h2>
        <LiveStatusPanel />
      </section>
      <WorkspaceLauncher />
      <QuickLinks />
      <WorkstationCard />
    </div>
  )
}
