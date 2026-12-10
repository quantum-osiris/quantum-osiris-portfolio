import { CopyDigestButton } from '@/components/portfolio/copy-button'

export function CopyableCode({ label, code }: { label: string; code: string }) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-md border border-border bg-background">
      <figcaption className="flex items-center justify-between gap-2 border-b border-border px-3 py-1.5">
        <span className="font-mono text-[11px] text-muted-foreground">{label}</span>
        <CopyDigestButton value={code} label={label} />
      </figcaption>
      <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </figure>
  )
}
