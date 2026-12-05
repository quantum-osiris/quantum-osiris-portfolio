import { Building2, Compass, ExternalLink } from 'lucide-react'

import { SYSTEMS_RESEARCH_TRACKS } from '@/lib/portfolio-data'

export function SystemsContextSection() {
  return (
    <section id="systems-context" aria-labelledby="systems-heading" className="scroll-mt-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          04 · Systems Engineering &amp; Research Context
        </p>
        <h2 id="systems-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Entity Alignment (CAGE 9HUP5), Trapped-Ion QCCD / qLDPC &amp; Domain-Separated Tracks
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Quantum information experiments, fault-tolerant decoding research, federal R&amp;D staging, and applied
          cyberphysical engineering are maintained in explicitly separated domains so grant reviewers, technical
          evaluators, and collaborators can audit each track against its own verification criteria.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {SYSTEMS_RESEARCH_TRACKS.map((track) => (
          <article key={track.id} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
            <header className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary">
                  {track.category === 'Entity & Standards' ? (
                    <Building2 className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Compass className="size-3.5" aria-hidden="true" />
                  )}
                  {track.category}
                </span>
                <span className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] text-foreground">
                  {track.status}
                </span>
              </div>
              <h3 className="text-base font-semibold text-foreground">{track.title}</h3>
              <p className="font-mono text-xs text-muted-foreground">{track.identifier}</p>
            </header>

            <p className="text-xs leading-relaxed text-muted-foreground">{track.summary}</p>

            <ul className="flex flex-col gap-2 pl-4 text-xs leading-relaxed text-muted-foreground list-disc">
              {track.technicalAnchors.map((anchor) => (
                <li key={anchor}>{anchor}</li>
              ))}
            </ul>

            <footer className="mt-auto flex flex-wrap gap-3 border-t border-border pt-3 font-mono text-xs">
              {track.primaryLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                >
                  {link.label}
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              ))}
            </footer>
          </article>
        ))}
      </div>
    </section>
  )
}
