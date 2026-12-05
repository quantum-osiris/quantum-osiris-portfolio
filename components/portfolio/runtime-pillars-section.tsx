'use client'

import { useState } from 'react'
import { Binary, Blocks, ExternalLink, GitBranch } from 'lucide-react'

import type { RepoRole } from '@/lib/portfolio-data'
import { CANONICAL_REPO_MAP, COMPILER_PIPELINE_STAGES, RUNTIME_PILLARS } from '@/lib/portfolio-data'
import { cn } from '@/lib/utils'

const ROLE_FILTERS: readonly { id: 'canonical-active' | 'all' | RepoRole; label: string }[] = [
  { id: 'canonical-active', label: 'Canonical & Active (11)' },
  { id: 'ARCHIVE_SNAPSHOT', label: 'Frozen Archives' },
  { id: 'DEPRECATED_OR_WORKTREE', label: 'Superseded / Worktrees' },
  { id: 'all', label: 'All Entries' },
]

const ROLE_BADGE: Record<RepoRole, string> = {
  CANONICAL: 'border-success/40 bg-success/15 text-success',
  ACTIVE_SPECIALIZED: 'border-primary/40 bg-primary/15 text-primary',
  ARCHIVE_SNAPSHOT: 'border-border bg-secondary text-foreground',
  DEPRECATED_OR_WORKTREE: 'border-destructive/40 bg-destructive/15 text-destructive',
}

export function RuntimePillarsSection() {
  const [roleFilter, setRoleFilter] = useState<'canonical-active' | 'all' | RepoRole>('canonical-active')

  const repos = CANONICAL_REPO_MAP.filter((repo) => {
    if (roleFilter === 'all') return true
    if (roleFilter === 'canonical-active') {
      return repo.role === 'CANONICAL' || repo.role === 'ACTIVE_SPECIALIZED'
    }
    return repo.role === roleFilter
  })

  return (
    <section id="runtime-pillars" aria-labelledby="pillars-heading" className="scroll-mt-8 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          03 · Core Software &amp; Runtime Pillars
        </p>
        <h2 id="pillars-heading" className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Governed Runtime, CyberContext, NCLM Speaking Gate &amp; DNA-Lang Compiler Pipeline
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Separates the deterministic capability-governed runtime (<code className="font-mono text-xs text-foreground">osiris-cli</code>,{' '}
          <code className="font-mono text-xs text-foreground">osiris-governance</code>,{' '}
          <code className="font-mono text-xs text-foreground">osiris-android</code>) and BEIR retrieval evaluation (
          <code className="font-mono text-xs text-foreground">osiris-cybercontext</code>) from the experimental byte-level{' '}
          <code className="font-mono text-xs text-foreground">NCLM</code> model and the{' '}
          <code className="font-mono text-xs text-foreground">dna::&#125;&#123;::lang</code> multi-target compiler.
        </p>
      </div>

      {/* 4 Architectural Pillars */}
      <div className="grid gap-5 lg:grid-cols-2">
        {RUNTIME_PILLARS.map((pillar) => (
          <article key={pillar.id} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
            <header className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary">
                  <Blocks className="size-3.5" aria-hidden="true" />
                  {pillar.subtitle}
                </span>
                <span className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] text-foreground">
                  {pillar.statusBadge}
                </span>
              </div>
              <h3 className="text-base font-semibold text-foreground">{pillar.title}</h3>
            </header>

            <ul className="flex flex-col gap-2 pl-4 text-xs leading-relaxed text-muted-foreground list-disc">
              {pillar.architecturePoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>

            <div className="rounded-md border border-dashed border-border bg-background/50 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
              <strong className="font-mono text-[11px] uppercase tracking-wider text-foreground">
                Verification Boundary:{' '}
              </strong>
              {pillar.verificationBoundary}
            </div>

            <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 font-mono text-[11px]">
              <div className="flex flex-wrap gap-2">
                {pillar.canonicalRepos.map((slug) => (
                  <a
                    key={slug}
                    href={`https://github.com/${slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground underline-offset-4 hover:text-primary hover:underline"
                  >
                    {slug}
                    <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                  </a>
                ))}
              </div>
              {pillar.doi && pillar.doiUrl ? (
                <a
                  href={pillar.doiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  DOI {pillar.doi}
                </a>
              ) : null}
            </footer>
          </article>
        ))}
      </div>

      {/* DNA-Lang Lowering & Hybrid PQC Pipeline */}
      <div id="compiler-pipeline" className="scroll-mt-8 flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
        <div className="flex items-center gap-2">
          <Binary className="size-4 text-primary" aria-hidden="true" />
          <h3 className="text-base font-semibold text-foreground">
            DNA-Lang Declarative Lowering &amp; Hybrid Post-Quantum Provenance Pipeline
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border font-mono uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 pr-3">Stage</th>
                <th className="px-3 py-2.5">Compilation / Envelope Layer</th>
                <th className="px-3 py-2.5">Emitted Targets &amp; Schemas</th>
                <th className="px-3 py-2.5">Canonical Implementation</th>
                <th className="px-3 py-2.5">Enforced Guarantee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {COMPILER_PIPELINE_STAGES.map((stage) => (
                <tr key={stage.step} className="align-top">
                  <td className="py-2.5 pr-3 font-mono font-semibold text-primary">{stage.step}</td>
                  <td className="px-3 py-2.5 font-medium text-foreground">{stage.layer}</td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground">{stage.targets}</td>
                  <td className="px-3 py-2.5 font-mono text-foreground">{stage.repoOwner}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{stage.guarantee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Canonical Repository Map */}
      <div id="repo-map" className="scroll-mt-8 flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-1">
            <div className="flex items-center gap-2">
              <GitBranch className="size-4 text-primary" aria-hidden="true" />
              <h3 className="text-base font-semibold text-foreground">
                Canonical Repository Map Across quantum-osiris, devinphillipdavis &amp; osiris-dnalang
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              In November 2026, core repositories migrated with intact Git commit history to{' '}
              <code className="font-mono text-foreground">github.com/quantum-osiris</code>. Use the map below to locate
              canonical active entrypoints and avoid stale pre-migration trees or local experiment worktrees.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter repository map">
            {ROLE_FILTERS.map((f) => {
              const active = roleFilter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRoleFilter(f.id)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground',
                  )}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border font-mono uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 pr-3">Repository</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Branch @ Commit</th>
                <th className="px-3 py-2.5">Scope &amp; Evaluator Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {repos.map((repo) => (
                <tr key={repo.slug} className="align-top">
                  <td className="whitespace-nowrap py-3 pr-3 font-mono">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
                    >
                      {repo.slug}
                      <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                    </a>
                    <div className="text-[11px] text-muted-foreground">{repo.domain}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className={cn('inline-flex rounded border px-1.5 py-0.5 font-mono text-[10px]', ROLE_BADGE[repo.role])}>
                      {repo.role}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-mono text-muted-foreground">
                    {repo.defaultBranch}@{repo.verifiedCommit}
                  </td>
                  <td className="px-3 py-3">
                    <div className="text-foreground">{repo.purpose}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">{repo.evaluatorGuidance}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
