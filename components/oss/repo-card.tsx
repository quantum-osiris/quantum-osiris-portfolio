import { CircleHelp, ExternalLink, GitBranch, Tag } from 'lucide-react'

import { CopyDigestButton } from '@/components/portfolio/copy-button'
import { buttonVariants } from '@/components/ui/button'
import { GITHUB_OWNER } from '@/lib/oss/catalog'
import type { RepoView } from '@/lib/oss/view-model'
import { cn } from '@/lib/utils'

import { CiBadge, ExecutionBadge, LicenseBadge, PlainBadge, TierBadge, TierGate } from './evidence-badges'

const PRESENCE_NOTE: Record<RepoView['presence'], string | null> = {
  live: null,
  'catalog-only': 'Live feed unavailable: catalog entry only.',
  missing: 'Not listed publicly on GitHub yet.',
}

export function RepoCard({ repo }: { repo: RepoView }) {
  const foreignOwner = repo.owner.toLowerCase() !== GITHUB_OWNER
  const headingId = `repo-${repo.key.replace(/[^a-z0-9]+/g, '-')}`
  const presenceNote = PRESENCE_NOTE[repo.presence]

  return (
    <article aria-labelledby={headingId} className="flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 id={headingId} className="min-w-0 font-mono text-sm">
            <a
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1 text-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              {foreignOwner && <span className="text-muted-foreground">{repo.owner}/</span>}
              <span className="truncate font-semibold">{repo.name}</span>
              <ExternalLink className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">(opens GitHub)</span>
            </a>
          </h3>
          {repo.description ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">{repo.description}</p>
          ) : (
            presenceNote && <p className="text-sm leading-relaxed text-muted-foreground">{presenceNote}</p>
          )}
        </div>
        {repo.headline && <TierBadge tier={repo.headline} className="mt-0.5" />}
      </header>

      <div className="flex flex-wrap items-center gap-1.5" aria-label="Live repository status">
        <CiBadge state={repo.ci} href={repo.ciUrl} />
        <LicenseBadge label={repo.license.label} toneName={repo.license.tone} title={repo.license.title} />
        {repo.releaseTag && repo.releaseUrl ? (
          <a
            href={repo.releaseUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 font-mono text-[11px] leading-4 text-foreground hover:border-primary/50"
            title="Latest release"
          >
            <Tag className="size-3" aria-hidden="true" />
            {repo.releaseTag}
          </a>
        ) : (
          <PlainBadge title={repo.detailed ? 'No published release' : 'Release not fetched'}>
            <Tag className="size-3" aria-hidden="true" />
            {repo.detailed ? 'no release' : 'release ?'}
          </PlainBadge>
        )}
        {repo.goodFirstIssues === null ? (
          <PlainBadge title="Good-first-issue count not fetched">
            <CircleHelp className="size-3" aria-hidden="true" />
            good first ?
          </PlainBadge>
        ) : (
          <a
            href={repo.links.issues}
            target="_blank"
            rel="noreferrer"
            className={cn(
              'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] leading-4',
              repo.goodFirstIssues > 0 ? 'border-primary/40 bg-primary/15 text-primary' : 'border-border text-muted-foreground',
            )}
          >
            {repo.goodFirstIssues} good first {repo.goodFirstIssues === 1 ? 'issue' : 'issues'}
          </a>
        )}
        {repo.archived && <PlainBadge>archived</PlainBadge>}
        {repo.fork && <PlainBadge>fork</PlainBadge>}
      </div>

      {repo.milestones.length > 0 && (
        <ul className="flex flex-col gap-3 border-t border-border pt-3" aria-label="Milestones">
          {repo.milestones.map((milestone) => (
            <li key={milestone.label} className="flex flex-col gap-1.5">
              <p className="text-sm leading-relaxed text-foreground text-pretty">{milestone.label}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <TierGate declared={milestone.declared} effective={milestone.effective} />
                {milestone.execution && <ExecutionBadge tag={milestone.execution} />}
                {milestone.anchor &&
                  (milestone.anchorHref ? (
                    <a
                      href={milestone.anchorHref}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[11px] text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                    >
                      {milestone.anchor.kind === 'doi' ? `doi:${milestone.anchor.ref.replace('10.5281/', '')}` : `@${milestone.anchor.ref}`}
                    </a>
                  ) : (
                    <span className="font-mono text-[11px] text-muted-foreground">{milestone.anchor.ref}</span>
                  ))}
              </div>
              {milestone.downgradeReason && (
                <p className="text-xs leading-relaxed text-muted-foreground">{milestone.downgradeReason}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <footer className="mt-auto flex flex-col gap-2 border-t border-border pt-3">
        <div className="flex min-w-0 items-center gap-2 rounded-md border border-border bg-background/60 px-2 py-1.5">
          <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground">{repo.links.clone}</code>
          <CopyDigestButton value={repo.links.clone} label={`clone command for ${repo.name}`} />
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={repo.links.codespace}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Codespace
            <span className="sr-only"> for {repo.name}</span>
          </a>
          <a
            href={repo.links.agentLab}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            Open in Quantum Agent Lab
            <span className="sr-only"> for {repo.name}</span>
          </a>
        </div>
      </footer>
    </article>
  )
}
