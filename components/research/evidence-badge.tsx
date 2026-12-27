import type { EvidenceBadge } from '@/lib/research-data'
import { cn } from '@/lib/utils'

const BADGE_TONE: Record<EvidenceBadge, string> = {
  PUBLISHED: 'border-success/40 bg-success/10 text-success',
  HARDWARE_VALIDATED: 'border-success/40 bg-success/10 text-success',
  HARDWARE_UNVALIDATED: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  PREREGISTERED: 'border-primary/40 bg-primary/10 text-primary',
  SIMULATION: 'border-border bg-secondary text-foreground',
  DRY_RUN: 'border-dashed border-muted-foreground/50 text-muted-foreground',
  NULL_OR_CORRECTION: 'border-destructive/40 bg-destructive/10 text-destructive',
  COMING_SOON: 'border-dashed border-muted-foreground/50 text-muted-foreground',
}

export const BADGE_DESCRIPTION: Record<EvidenceBadge, string> = {
  PUBLISHED: 'Published record (preprint, dataset, software release, or correction) with an external anchor.',
  HARDWARE_VALIDATED: 'Executed on physical QPU hardware with inspectable job evidence.',
  HARDWARE_UNVALIDATED: 'Emulator/offline verified only — no physical hardware execution claimed.',
  PREREGISTERED: 'Hypothesis, thresholds, or hashes frozen before execution.',
  SIMULATION: 'Classical simulator or emulator output; never conflated with QPU hardware runs.',
  DRY_RUN: 'Dry-run baseline; no production or hardware shots claimed.',
  NULL_OR_CORRECTION: 'Null result, adverse baseline, or formal correction — published as a first-class record.',
  COMING_SOON: 'Planned future work; not yet executed.',
}

export function EvidenceBadgeTag({ badge }: { badge: EvidenceBadge }) {
  return (
    <span
      title={BADGE_DESCRIPTION[badge]}
      className={cn(
        'inline-flex w-fit shrink-0 items-center rounded border px-1.5 py-0.5 font-mono text-[10px] leading-4',
        BADGE_TONE[badge],
      )}
    >
      {badge}
    </span>
  )
}

export function EvidenceBadgeList({ badges }: { badges: readonly EvidenceBadge[] }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {badges.map((badge) => (
        <EvidenceBadgeTag key={badge} badge={badge} />
      ))}
    </span>
  )
}
