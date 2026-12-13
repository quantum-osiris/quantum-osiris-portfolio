import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { DigitalLab } from '@/components/lab/digital-lab'
import { cms } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Digital Lab · Projects, Notes & Workbench',
  description:
    'Explore the Quantum OSIRIS project map, evidence-led lab notes, and active systems engineering workbench.',
  alternates: { canonical: '/lab' },
}

export default async function DigitalLabPage() {
  const [systems, notes] = await Promise.all([
    cms.getEntry('systems', 'osiris-control-room'),
    cms.getEntries('labNotes'),
  ])

  if (!systems || systems.data.status !== 'published') notFound()

  return (
    <DigitalLab
      systems={systems.data}
      notes={notes.filter((note) => note.data.status === 'published')}
    />
  )
}
