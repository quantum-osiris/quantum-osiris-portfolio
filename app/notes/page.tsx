import type { Metadata } from 'next'
import { Content } from 'v0-cms/react'

import { PageIntro, PageShell } from '@/components/page-shell'
import { cms } from '@/lib/cms'
import { formatDate } from '@/lib/results'

export const metadata: Metadata = {
  title: 'Notes',
  description: 'Short notes on method: how evidence is labelled, promoted and dated.',
  alternates: { canonical: '/notes' },
}

export default async function NotesPage() {
  const notes = (await cms.getEntries('labNotes'))
    .filter((note) => note.data.status === 'published')
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))

  return (
    <PageShell className="flex flex-col gap-12">
      <PageIntro title="Notes">
        <p>How evidence is labelled, promoted and dated in this work.</p>
      </PageIntro>
      <div className="border-t border-border">
        {notes.map((note) => (
          <article
            key={note.slug}
            id={note.slug}
            className="grid scroll-mt-6 gap-x-10 gap-y-3 border-b border-border py-9 md:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <time dateTime={String(note.data.date).slice(0, 10)} className="text-base text-muted-foreground">
              {formatDate(String(note.data.date).slice(0, 10))}
            </time>
            <div className="prose-note">
              <h2 className="section-title">{note.title}</h2>
              <Content markdown={note.body} />
              <p className="text-base text-muted-foreground">Source: {note.data.sourceNote}</p>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  )
}
