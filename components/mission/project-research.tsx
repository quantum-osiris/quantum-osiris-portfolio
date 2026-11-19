'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, FlaskConical, Plus } from 'lucide-react'

import type { MissionDoc, Project } from '@/lib/mission/types'
import { Button } from '@/components/ui/button'
import { programView } from '@/lib/mission/selectors'
import { plural } from './format'
import { ProgramDialog } from './program-dialog'
import { EmptyNote, SectionHeading } from './ui'

export function ProjectResearch({ doc, project }: { doc: MissionDoc; project: Project }) {
  const [creating, setCreating] = useState(false)
  const programs = doc.programs.filter((program) => program.projectId === project.id && program.archivedAt === null)
  const readOnly = project.archivedAt !== null

  return (
    <section aria-labelledby="project-research-heading" className="flex flex-col gap-4">
      <SectionHeading
        id="project-research-heading"
        action={
          readOnly ? null : (
            <Button type="button" size="sm" variant="outline" onClick={() => setCreating(true)}>
              <Plus aria-hidden="true" />
              New research program
            </Button>
          )
        }
      >
        Research
      </SectionHeading>

      {programs.length === 0 ? (
        <EmptyNote>No research programs are tied to this project.</EmptyNote>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
          {programs.map((program) => {
            const view = programView(doc, program)
            const live = view.experiments.filter((experiment) => experiment.withdrawnAt === null).length
            return (
              <li key={program.id}>
                <Link
                  href={`/research#program-${program.id}`}
                  className="group flex items-center justify-between gap-4 p-4 transition-colors hover:bg-secondary/60 focus-visible:bg-secondary/60 focus-visible:outline-none"
                >
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <FlaskConical className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="text-pretty">{program.title}</span>
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {plural(view.hypotheses.length, 'hypothesis', 'hypotheses')} · {plural(live, 'experiment')}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {creating ? <ProgramDialog doc={doc} defaultProjectId={project.id} onClose={() => setCreating(false)} /> : null}
    </section>
  )
}
