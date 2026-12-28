import type { Metadata } from 'next'

import { ActivityView } from '@/components/mission/activity-view'
import { PageShell } from '@/components/page-shell'

export const metadata: Metadata = { title: 'Activity', robots: { index: false } }

export default function ActivityPage() {
  return (
    <PageShell>
      <ActivityView />
    </PageShell>
  )
}
