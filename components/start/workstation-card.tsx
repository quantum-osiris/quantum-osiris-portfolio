import { workstation } from '@/lib/start-data'

export function WorkstationCard() {
  return (
    <section
      aria-labelledby="node-heading"
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="node-heading" className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Engineering node
          </h2>
          <p className="mt-1 font-mono text-sm text-foreground">{workstation.hostname}</p>
        </div>
        <p className="text-right font-mono text-xs text-muted-foreground">
          {workstation.os}
          <br />
          build {workstation.build}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
        {workstation.specs.map((spec) => (
          <div key={spec.label} className="flex flex-col">
            <dt className="font-mono text-xs text-muted-foreground">{spec.label}</dt>
            <dd className="text-sm text-foreground">{spec.value}</dd>
            {spec.detail ? <dd className="text-xs text-muted-foreground">{spec.detail}</dd> : null}
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between font-mono text-xs text-muted-foreground">
          <span>Disk</span>
          <span>{workstation.storageUsedPct}% used</span>
        </div>
        <div
          role="progressbar"
          aria-label="Disk used"
          aria-valuenow={workstation.storageUsedPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${workstation.storageUsedPct}%` }} />
        </div>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        {
          'These figures were copied from Windows Settings on 15 Nov 2026. A web page cannot read processor, memory or GPU load, so nothing here is live. 8 GB VRAM fits 7–8B models at 4-bit quantization; larger models offload to system RAM.'
        }
      </p>
    </section>
  )
}
