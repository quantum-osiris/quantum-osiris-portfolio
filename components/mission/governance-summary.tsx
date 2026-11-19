import type { GovernanceCounts } from '@/lib/mission/selectors'
import { GOVERNANCE_MEANING } from '@/lib/mission/labels'
import { GOVERNANCE_ORDER, GovernanceBadge } from './badges'

export function GovernanceSummary({ counts }: { counts: GovernanceCounts }) {
  return (
    <section aria-labelledby="governance-heading" className="flex flex-col gap-4">
      <h2 id="governance-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Tasks by governance state
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {GOVERNANCE_ORDER.map((state) => (
          <div key={state} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
            <dt>
              <GovernanceBadge state={state} />
            </dt>
            <dd className="font-mono text-3xl font-medium tabular-nums text-foreground">{counts[state]}</dd>
            <dd className="text-xs leading-relaxed text-muted-foreground">{GOVERNANCE_MEANING[state]}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function GovernanceLegend() {
  return (
    <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
      {GOVERNANCE_ORDER.map((state) => (
        <div key={state} className="flex items-center gap-2">
          <dt>
            <GovernanceBadge state={state} />
          </dt>
          <dd className="text-xs leading-relaxed text-muted-foreground">{GOVERNANCE_MEANING[state]}</dd>
        </div>
      ))}
    </dl>
  )
}
