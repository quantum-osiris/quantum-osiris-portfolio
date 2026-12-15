import Link from 'next/link'
import { ArrowDownRight, ArrowRight, BookOpenText, FlaskConical, FolderKanban, Workflow } from 'lucide-react'
import { Content, formatDate } from 'v0-cms/react'
import type { CmsEntry } from 'v0-cms'

import { OpenSourceRepoHub } from '@/components/oss/open-source-repo-hub'
import type { LabNoteData, SystemsPageData } from '@/v0-cms.config'
import { cn } from '@/lib/utils'

type LabNote = CmsEntry<LabNoteData>

const STATUS_TONE: Record<LabNoteData['evidence'], string> = {
  VERIFIED: 'border-success/40 bg-success/10 text-success',
  'AUDIT-REPORTED': 'border-primary/40 bg-primary/10 text-primary',
  CLAIMED: 'border-primary/40 bg-primary/10 text-primary',
  TODO: 'border-dashed border-border text-muted-foreground',
}

const WORKBENCH_LINKS = [
  {
    href: '/systems',
    icon: Workflow,
    label: 'System map',
    detail: 'Dual-substrate topology · L0–L8 · evidence gates',
  },
  {
    href: '/research',
    icon: FlaskConical,
    label: 'Research log',
    detail: 'Campaigns, preregistration, nulls, and provenance',
  },
  {
    href: '/portfolio#mission-control',
    icon: FolderKanban,
    label: 'Mission Control',
    detail: 'Local browser ledger · operator-owned workbench',
  },
  {
    href: '/activity',
    icon: BookOpenText,
    label: 'Activity chain',
    detail: 'Append-only local activity history',
  },
] as const

export function DigitalLab({
  systems,
  notes,
}: {
  systems: SystemsPageData
  notes: LabNote[]
}) {
  const openGoals = systems.goals.filter((goal) => goal.status === 'TODO' || goal.status === 'AUDIT-REPORTED')

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="digital-lab-heading" className="flex flex-col gap-6 border-b border-border pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">{systems.eyebrow}</p>
          <span className="inline-flex items-center gap-1.5 rounded border border-success/40 bg-success/10 px-2 py-1 font-mono text-[10px] text-success">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            DIGITAL LAB · EVIDENCE FIRST
          </span>
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-end">
          <div className="flex max-w-4xl flex-col gap-3">
            <h1 id="digital-lab-heading" className="text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl md:text-5xl">
              {systems.labTitle}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">{systems.labSummary}</p>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Work in progress</span>
            <strong className="font-mono text-2xl font-medium text-foreground">{openGoals.length.toString().padStart(2, '0')}</strong>
            <span className="text-xs text-muted-foreground">goals still carrying open evidence gates</span>
          </div>
        </div>
        <nav aria-label="Digital lab sections" className="flex flex-wrap gap-2">
          {[
            { href: '#projects', label: 'Projects' },
            { href: '#lab-notes', label: 'Lab notes' },
            { href: '#workbench', label: 'Workbench' },
          ].map((item) => (
            <a key={item.href} href={item.href} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:border-success/40 hover:text-success">
              {item.label}<ArrowDownRight className="size-3" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </section>

      <section id="projects" aria-label="Open source projects" className="scroll-mt-8">
        <OpenSourceRepoHub headingLevel="h2" />
      </section>

      <section id="lab-notes" aria-labelledby="lab-notes-heading" className="scroll-mt-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">02 / Field notes</p>
            <h2 id="lab-notes-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Research, decisions, and lab notes</h2>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">{notes.length} published notes</span>
        </div>
        {notes.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">No published lab notes yet.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {notes.map((note) => (
              <article key={note.slug} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-wider text-success">{note.data.category}</span>
                  <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[9px]', STATUS_TONE[note.data.evidence])}>{note.data.evidence}</span>
                </div>
                <h3 className="text-base font-semibold leading-snug text-foreground">{note.title}</h3>
                {note.data.date && <time dateTime={note.data.date} className="font-mono text-[10px] text-muted-foreground">{formatDate(note.data.date)}</time>}
                <p className="text-sm leading-relaxed text-muted-foreground">{note.data.excerpt}</p>
                <details className="group mt-auto border-t border-border pt-3">
                  <summary className="cursor-pointer text-xs font-medium text-foreground marker:text-success">Read note</summary>
                  <div className="v0-note-content flex flex-col gap-3 pt-3 text-sm leading-relaxed text-muted-foreground [&_a]:text-success [&_a]:underline [&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-4 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1">
                    <Content markdown={note.body} />
                    <p className="border-t border-border pt-2 font-mono text-[10px] leading-relaxed">{note.data.sourceNote}</p>
                  </div>
                </details>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="workbench" aria-labelledby="workbench-heading" className="scroll-mt-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-success">03 / Workbench</p>
            <h2 id="workbench-heading" className="mt-1 text-lg font-semibold tracking-tight text-foreground">Open work, visible gates</h2>
          </div>
          <Link href="/systems" className="inline-flex items-center gap-1 font-mono text-xs text-success underline-offset-4 hover:underline">
            Full systems map <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {openGoals.map((goal) => (
            <article key={goal.id} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-wider text-success">{goal.id}</span>
                <span className={cn('rounded border px-1.5 py-0.5 font-mono text-[9px]', STATUS_TONE[goal.status])}>{goal.status}</span>
              </div>
              <h3 className="text-sm font-semibold text-foreground">{goal.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{goal.summary}</p>
              <p className="mt-auto border-t border-border pt-3 text-xs leading-relaxed text-foreground">
                <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">Next gate · </span>
                {goal.acceptance}
              </p>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {WORKBENCH_LINKS.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href} className="group flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-success/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-secondary text-success">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">{item.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{item.detail}</span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <p className="border-t border-border pt-4 font-mono text-[10px] leading-relaxed text-muted-foreground">
        {systems.sourceNote}
      </p>
    </div>
  )
}
