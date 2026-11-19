'use client'

import Link from 'next/link'

import type { ChainReport } from '@/lib/mission/ledger'
import type { MissionDoc } from '@/lib/mission/types'
import { useChainReport } from '@/hooks/use-mission'
import { actionLabel } from '@/lib/mission/labels'
import { recentActivity } from '@/lib/mission/selectors'
import { formatInstant, plural, shortHash } from './format'
import { EmptyNote, SectionHeading } from './ui'

export function ChainStatus({ report }: { report: ChainReport | undefined }) {
  if (!report) return <p className="font-mono text-xs text-muted-foreground">Checking the log…</p>
  if (!report.ok) {
    return (
      <p role="alert" className="text-xs leading-relaxed text-destructive">
        The log failed its check. {report.reason}
      </p>
    )
  }
  if (report.head === null) return <p className="font-mono text-xs text-muted-foreground">No entries to check yet.</p>
  return (
    <p className="font-mono text-xs text-muted-foreground">
      {plural(report.length, 'entry', 'entries')} re-hashed, all match. Head{' '}
      <span className="text-foreground" title={report.head}>
        {shortHash(report.head)}
      </span>
    </p>
  )
}

interface ActivityFeedProps {
  doc: MissionDoc
  headingId: string
  title: string
  projectId?: string
  limit?: number
}

export function ActivityFeed({ doc, headingId, title, projectId, limit = 8 }: ActivityFeedProps) {
  const entries = recentActivity(doc, limit, projectId)
  const report = useChainReport(doc)

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <SectionHeading
        id={headingId}
        action={
          <Link
            href="/activity"
            className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Full log
          </Link>
        }
      >
        {title}
      </SectionHeading>

      {entries.length === 0 ? (
        <EmptyNote>Nothing has been recorded here yet.</EmptyNote>
      ) : (
        <ol className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
          {entries.map((entry) => (
            <li key={entry.seq} className="flex flex-col gap-1 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 text-sm leading-snug text-foreground">
                  <span className="font-medium">{actionLabel(entry.action)}</span>
                  {entry.subject_title ? (
                    <span className="text-muted-foreground">{`: ${entry.subject_title}`}</span>
                  ) : null}
                </p>
                <time dateTime={entry.at} className="shrink-0 font-mono text-xs text-muted-foreground">
                  {formatInstant(entry.at)}
                </time>
              </div>
              {entry.detail ? (
                <p className="line-clamp-2 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                  {entry.detail}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      )}

      {projectId === undefined ? <ChainStatus report={report} /> : null}
    </section>
  )
}
