'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'

import type { MissionDoc } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { useMission } from '@/hooks/use-mission'
import { overviewCounts } from '@/lib/mission/selectors'
import { ActivityFeed } from './activity-feed'
import { DecisionQueue } from './decision-queue'
import { GovernanceLegend, GovernanceSummary } from './governance-summary'
import { ImportDialog } from './import-dialog'
import { ProjectDialog } from './project-dialog'
import { pendingBundle, ProjectSection } from './project-section'
import { StoreProblem } from './store-problem'
import { LoadingNote } from './ui'

export function MissionOverview() {
  const { doc, error } = useMission()

  if (error) return <StoreProblem error={error} />
  if (!doc) return <LoadingNote />
  if (doc.projects.length === 0 && doc.activity.length === 0) return <FirstRun doc={doc} />

  return (
    <div className="flex flex-col gap-12">
      <GovernanceSummary counts={overviewCounts(doc)} />
      <ProjectSection doc={doc} />
      <div className="grid gap-10 lg:grid-cols-2">
        <DecisionQueue doc={doc} />
        <ActivityFeed doc={doc} headingId="activity-heading" title="Recent activity" />
      </div>
    </div>
  )
}

function FirstRun({ doc }: { doc: MissionDoc }) {
  const [dialog, setDialog] = useState<'new' | 'import' | null>(null)
  const bundle = pendingBundle(doc)

  return (
    <section
      aria-labelledby="first-run-heading"
      className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex max-w-2xl flex-col gap-2">
        <h2 id="first-run-heading" className="text-lg font-semibold text-foreground">
          No projects yet
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          Projects, tasks, research records and the log of every change are kept in this browser and nowhere else.
          Start a project of your own, or review the records proposed from your reports.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => setDialog('new')}>
          <Plus aria-hidden="true" />
          New project
        </Button>
        {bundle ? (
          <Button type="button" variant="outline" onClick={() => setDialog('import')}>
            Review proposals from your reports
          </Button>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-5">
        <p className="text-sm font-medium text-foreground">Every task is in one of four states</p>
        <GovernanceLegend />
      </div>

      {dialog === 'new' ? <ProjectDialog onClose={() => setDialog(null)} /> : null}
      {dialog === 'import' && bundle ? <ImportDialog bundle={bundle} onClose={() => setDialog(null)} /> : null}
    </section>
  )
}
