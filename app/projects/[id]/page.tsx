import type { Metadata } from 'next'

import { ProjectView } from '@/components/mission/project-view'
import { PageShell } from '@/components/page-shell'

export const metadata: Metadata = { title: 'Project', robots: { index: false } }

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <PageShell>
      <ProjectView projectId={id} />
    </PageShell>
  )
}
