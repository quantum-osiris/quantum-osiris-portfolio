import { ArrowRight, ShieldCheck } from 'lucide-react'

import { DEFINITION_OF_DONE } from '@/lib/mission-control-data'

/** Renders the enforceable engineering lifecycle as a gate visualizer. */
export function DonePipeline() {
  return (
    <section aria-labelledby="done-pipeline-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Definition of Done · Cryptographic Gates</p>
        <h2 id="done-pipeline-heading" className="text-base font-semibold text-foreground">
          Enforceable Engineering Lifecycle
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Every shipped work package traverses these gates in order. A stage that fails closes the pipeline — work does
          not skip ahead to merge.
        </p>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {DEFINITION_OF_DONE.map((stage, index) => (
          <li key={stage.step} className="relative flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Gate {stage.step}</span>
              {index === DEFINITION_OF_DONE.length - 1 ? (
                <ShieldCheck className="size-4 text-success" aria-hidden="true" />
              ) : (
                <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
              )}
            </div>
            <h3 className="text-sm font-semibold text-foreground text-pretty">{stage.name}</h3>
            <p className="text-xs leading-relaxed text-muted-foreground text-pretty">{stage.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
