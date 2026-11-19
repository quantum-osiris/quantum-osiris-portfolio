import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, CircleDashed, ShieldCheck } from 'lucide-react'

import type { VerdictBasis } from '@/lib/mission/governance'
import type { ExecutionClass, GovernanceState, Verdict } from '@/lib/mission/types'
import {
  EXECUTION_CLASS_LABEL,
  EXECUTION_CLASS_MEANING,
  GOVERNANCE_LABEL,
  GOVERNANCE_MEANING,
  VERDICT_LABEL,
  VERDICT_MEANING,
} from '@/lib/mission/labels'
import { cn } from '@/lib/utils'

const badge = 'inline-flex w-fit shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-xs leading-4'

const tone = {
  dashed: 'border-dashed border-muted-foreground/60 text-muted-foreground',
  neutral: 'border-border bg-secondary text-foreground',
  attention: 'border-primary/40 bg-primary/15 text-primary',
  good: 'border-success/40 bg-success/15 text-success',
  bad: 'border-destructive/40 bg-destructive/15 text-destructive',
  quiet: 'border-border text-muted-foreground',
}

const governanceTone: Record<GovernanceState, string> = {
  proposed: tone.dashed,
  approved: tone.neutral,
  unverified: tone.attention,
  verified: tone.good,
}

const governanceIcon = {
  proposed: CircleDashed,
  approved: CircleCheck,
  unverified: CircleAlert,
  verified: ShieldCheck,
}

export const GOVERNANCE_ORDER: readonly GovernanceState[] = ['proposed', 'approved', 'unverified', 'verified']

export function GovernanceBadge({ state }: { state: GovernanceState }) {
  const Icon = governanceIcon[state]
  return (
    <span className={cn(badge, governanceTone[state])} title={GOVERNANCE_MEANING[state]}>
      <Icon className="size-3" aria-hidden="true" />
      {GOVERNANCE_LABEL[state]}
    </span>
  )
}

const verdictTone: Record<Verdict, string> = {
  open: tone.dashed,
  supported: tone.good,
  null: tone.neutral,
  refuted: tone.bad,
  artifact: tone.attention,
  'not-evaluated': tone.dashed,
}

export function VerdictBadge({ verdict, basis }: { verdict: Verdict; basis?: VerdictBasis }) {
  const qualifier = basis && basis !== 'none' ? `, ${basis}` : ''
  return (
    <span className={cn(badge, verdictTone[verdict])} title={VERDICT_MEANING[verdict]}>
      {VERDICT_LABEL[verdict]}
      {qualifier}
    </span>
  )
}

export function ExecutionClassBadge({ executionClass }: { executionClass: ExecutionClass }) {
  return (
    <span className={cn(badge, tone.quiet)} title={EXECUTION_CLASS_MEANING[executionClass]}>
      {EXECUTION_CLASS_LABEL[executionClass]}
    </span>
  )
}

export function Tag({ children, emphasis = false, title }: { children: ReactNode; emphasis?: boolean; title?: string }) {
  return (
    <span className={cn(badge, emphasis ? tone.neutral : tone.quiet)} title={title}>
      {children}
    </span>
  )
}
