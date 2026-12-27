import Link from 'next/link'
import { ArrowRight, ExternalLink, Smartphone } from 'lucide-react'

import type { ResolvedReleaseCard } from '@/lib/android-hub-data'
import { cn } from '@/lib/utils'

/** Compact homepage download strip powered by the central release configuration. */
export function AndroidDownloadStrip({ cards }: { cards: readonly ResolvedReleaseCard[] }) {
  return (
    <section aria-labelledby="android-strip-heading" className="flex scroll-mt-8 flex-col gap-5" id="android-downloads">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">HORUS Mobile Edge · Node Alpha</p>
          <h2 id="android-strip-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Android Downloads &amp; Release Hub
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
            Sovereign foldable tooling validated on the Galaxy Z Fold 8: the zero-INTERNET NEXUS-IME-001 keyboard, the
            org.horus.app foldable workstation, and the Quantum Agent Lab companion (coming soon).
          </p>
        </div>
        <Link
          href="/android"
          className="inline-flex items-center gap-1 font-mono text-xs text-primary underline-offset-4 hover:underline"
        >
          Full Android hub <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>

      <ul className="grid gap-3 md:grid-cols-3">
        {cards.map((card) => {
          const comingSoon = card.status === 'coming-soon'
          const ctaLabel = card.ctaLabel
          return (
            <li key={card.id} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-secondary text-primary">
                  <Smartphone className="size-4" aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    'rounded border px-1.5 py-0.5 font-mono text-[10px]',
                    comingSoon
                      ? 'border-dashed border-muted-foreground/50 text-muted-foreground'
                      : 'border-success/40 bg-success/10 text-success',
                  )}
                >
                  {comingSoon ? 'COMING SOON' : 'DOWNLOAD AVAILABLE'}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-semibold text-foreground text-pretty">{card.name}</h3>
                <p className="font-mono text-[10px] text-muted-foreground">{card.versionLabel}</p>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <a
                  href={card.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-primary underline-offset-4 hover:underline"
                >
                  {ctaLabel}
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
                {comingSoon ? (
                  <Link href="/mission-control" className="font-mono text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    Track on Mission Control
                  </Link>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
