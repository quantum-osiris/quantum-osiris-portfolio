'use client'

import type { ProposalBundle } from '@/lib/mission/proposals'
import { useCommand } from '@/hooks/use-mission'
import { bundleCounts } from '@/lib/mission/proposals'
import { Button } from '@/components/ui/button'
import { plural } from './format'
import { ErrorNote, Modal, useCloseModal } from './ui'

export function ImportDialog({ bundle, onClose }: { bundle: ProposalBundle; onClose: () => void }) {
  return (
    <Modal title={bundle.title} description={bundle.description} onClose={onClose}>
      <ImportReview bundle={bundle} />
    </Modal>
  )
}

function ImportReview({ bundle }: { bundle: ProposalBundle }) {
  const close = useCloseModal()
  const { run, error, pending } = useCommand()
  const counts = bundleCounts(bundle)

  async function importAll() {
    if (await run({ type: 'proposals.import', bundleId: bundle.id })) close()
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
        {bundle.projects.map((project) => (
          <li key={project.name} className="flex flex-col gap-1.5 p-3">
            <p className="text-sm font-medium text-foreground">{project.name}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {project.sourceRef} · {plural(project.tasks.length, 'task')}
              {project.programs.length > 0 ? ` · ${plural(project.programs.length, 'research program')}` : ''}
            </p>
            <details className="text-xs text-muted-foreground">
              <summary className="w-fit cursor-pointer text-primary underline-offset-4 hover:underline">
                Show the tasks
              </summary>
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 leading-relaxed">
                {project.tasks.map((task) => (
                  <li key={task.title}>{task.title}</li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>

      <p className="text-sm leading-relaxed text-muted-foreground">
        Every task arrives as a proposal. Nothing is approved, started or verified until you do it, and no experiment
        results are imported.
      </p>

      <ErrorNote message={error} />
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="ghost" onClick={close}>
          Not now
        </Button>
        <Button type="button" disabled={pending} onClick={importAll}>
          Import {plural(counts.tasks, 'task')} as proposals
        </Button>
      </div>
    </div>
  )
}
