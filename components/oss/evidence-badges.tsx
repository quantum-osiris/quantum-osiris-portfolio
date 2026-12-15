import { ArrowRight, CircleAlert, CircleCheck, CircleDashed, CircleMinus, CircleX, LoaderCircle, Scale } from 'lucide-react'

import {
  CI_LABEL,
  EXECUTION_MEANING,
  TIER_MEANING,
  type CiState,
  type EvidenceTier,
  type ExecutionTag,
} from '@/lib/oss/evidence-gate'
import type { LicenseTone } from '@/lib/oss/view-model'
import { cn } from '@/lib/utils'

const badge = 'inline-flex w-fit shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] leading-4'

const tone = {
  good: 'border-success/40 bg-success/15 text-success',
  bad: 'border-destructive/40 bg-destructive/15 text-destructive',
  warn: 'border-primary/40 bg-primary/15 text-primary',
  neutral: 'border-border bg-secondary text-foreground',
  quiet: 'border-border text-muted-foreground',
  dashed: 'border-dashed border-muted-foreground/60 text-muted-foreground',
}

const TIER_TONE: Record<EvidenceTier, string> = {
  VERIFIED: tone.good,
  'AUDIT-REPORTED': tone.neutral,
  CLAIMED: tone.warn,
  TODO: tone.dashed,
}

export function TierBadge({ tier, className }: { tier: EvidenceTier; className?: string }) {
  return (
    <span className={cn(badge, TIER_TONE[tier], className)} title={TIER_MEANING[tier]}>
      {tier}
    </span>
  )
}

/** Shows the declared tier struck through when live proof lowered it. */
export function TierGate({ declared, effective }: { declared: EvidenceTier; effective: EvidenceTier }) {
  if (declared === effective) return <TierBadge tier={effective} />
  return (
    <span className="inline-flex items-center gap-1">
      <span className="font-mono text-[11px] text-muted-foreground line-through decoration-destructive/70">
        <span className="sr-only">Declared </span>
        {declared}
      </span>
      <ArrowRight className="size-3 text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">shown as </span>
      <TierBadge tier={effective} />
    </span>
  )
}

export function ExecutionBadge({ tag }: { tag: ExecutionTag }) {
  return (
    <span className={cn(badge, tag === 'PHYSICAL_QPU' ? tone.neutral : tone.quiet)} title={EXECUTION_MEANING[tag]}>
      {tag}
    </span>
  )
}

const CI_TONE: Record<CiState, string> = {
  pass: tone.good,
  fail: tone.bad,
  skipped: tone.warn,
  running: tone.neutral,
  none: tone.quiet,
  unknown: tone.dashed,
}

const CI_ICON = {
  pass: CircleCheck,
  fail: CircleX,
  skipped: CircleAlert,
  running: LoaderCircle,
  none: CircleMinus,
  unknown: CircleDashed,
}

const CI_TITLE: Record<CiState, string> = {
  pass: 'Every GitHub Actions run on the default-branch head succeeded.',
  fail: 'At least one GitHub Actions run on the default-branch head failed.',
  skipped: 'Runs were skipped, neutral or cancelled. A skip is not a pass.',
  running: 'Runs on the default-branch head are still in progress.',
  none: 'No GitHub Actions runs on the default-branch head.',
  unknown: 'CI status was not fetched.',
}

export function CiBadge({ state, href }: { state: CiState; href: string | null }) {
  const Icon = CI_ICON[state]
  const content = (
    <>
      <Icon className="size-3" aria-hidden="true" />
      {CI_LABEL[state]}
    </>
  )
  const className = cn(badge, CI_TONE[state])
  if (!href) {
    return (
      <span className={className} title={CI_TITLE[state]}>
        {content}
      </span>
    )
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(className, 'hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50')}
      title={CI_TITLE[state]}
    >
      {content}
    </a>
  )
}

const LICENSE_TONE: Record<LicenseTone, string> = {
  open: tone.neutral,
  custom: tone.quiet,
  missing: tone.warn,
  unknown: tone.dashed,
}

export function LicenseBadge({ label, toneName, title }: { label: string; toneName: LicenseTone; title: string }) {
  return (
    <span className={cn(badge, LICENSE_TONE[toneName])} title={title}>
      <Scale className="size-3" aria-hidden="true" />
      {label}
    </span>
  )
}

export function PlainBadge({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <span className={cn(badge, tone.quiet)} title={title}>
      {children}
    </span>
  )
}
