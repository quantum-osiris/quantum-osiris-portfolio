import { notFound } from 'next/navigation'

import { DigitalLab } from '@/components/lab/digital-lab'
import { cms } from '@/lib/cms'

export async function DigitalLabHome() {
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
