import { VERDICTS } from '@/lib/results'
import type { Verdict } from '@/lib/results'
import { cn } from '@/lib/utils'

export const VERDICT_TEXT: Record<Verdict, string> = {
  supported: 'text-supported',
  partial: 'text-partial',
  null: 'text-null',
  refuted: 'text-refuted',
}

/** One shape per verdict, so the meaning survives without colour. */
function VerdictMark({ verdict }: { verdict: Verdict }) {
  return (
    <svg viewBox="0 0 16 16" className="size-[0.85em] shrink-0" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4">
      {verdict === 'supported' ? <circle cx="8" cy="8" r="6.5" fill="currentColor" /> : null}
      {verdict === 'partial' ? (
        <>
          <circle cx="8" cy="8" r="6.3" />
          <path d="M8 1.7a6.3 6.3 0 0 1 0 12.6z" fill="currentColor" stroke="none" />
        </>
      ) : null}
      {verdict === 'null' ? <circle cx="8" cy="8" r="6.3" /> : null}
      {verdict === 'refuted' ? <path d="M2.5 2.5l11 11M13.5 2.5l-11 11" strokeWidth="3" /> : null}
    </svg>
  )
}

export function VerdictLabel({ verdict, className }: { verdict: Verdict; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-[0.45em] font-bold whitespace-nowrap', VERDICT_TEXT[verdict], className)}>
      <VerdictMark verdict={verdict} />
      {VERDICTS[verdict].label}
    </span>
  )
}
