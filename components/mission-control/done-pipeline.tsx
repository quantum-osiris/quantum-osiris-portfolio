import { ArrowRight, ShieldCheck } from 'lucide-react'

import { DEFINITION_OF_DONE } from '@/lib/mission-control-data'

/** Renders the enforceable engineering lifecycle as a gate visualizer. */
export function DonePipeline() {
  return (
    <section aria-labelledby="done-pipeline-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 id="done-pipeline-heading" className="section-title">
          What “done” means
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Work passes these gates in order. If one fails, the work stops there.
        </p>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {DEFINITION_OF_DONE.map((stage, index) => (
          <li key={stage.step} className="relative flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground">Gate {stage.step}</span>
              {index === DEFINITION_OF_DONE.length - 1 ? (
                <ShieldCheck className="size-4 text-success" aria-hidden="true" />
              ) : (
                <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
              )}
            </div>
            <h3 className="text-sm font-semibold text-foreground text-pretty">{stage.name}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{stage.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
