import type { RepoView } from '@/lib/oss/view-model'
import { GITHUB_OWNER } from '@/lib/oss/catalog'

import { CiBadge, ExecutionBadge, TierGate } from './evidence-badges'

const PRESENCE_NOTE: Record<RepoView['presence'], string | null> = {
  live: null,
  'catalog-only': 'GitHub could not be reached, so its current state is not shown.',
  missing: 'Not public on GitHub yet.',
}

/** One repository. Facts GitHub did not return are left out, not shown as unknown. */
export function RepoCard({ repo }: { repo: RepoView }) {
  const foreignOwner = repo.owner.toLowerCase() !== GITHUB_OWNER
  const headingId = `repo-${repo.key.replace(/[^a-z0-9]+/g, '-')}`
  const license = { open: repo.license.label, custom: 'Custom licence', missing: 'No licence file', unknown: null }
  const facts = [
    repo.archived ? 'Archived' : null,
    repo.fork ? 'Fork' : null,
    repo.presence === 'live' ? license[repo.license.tone] : null,
  ].filter((fact) => fact !== null)

  return (
    <article aria-labelledby={headingId} className="flex min-w-0 flex-col gap-2 border-t border-border py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id={headingId} className="text-lg font-bold">
          {repo.presence === 'missing' ? (
            repo.name
          ) : (
            <a href={repo.url} className="link">
              {foreignOwner ? `${repo.owner}/` : ''}
              {repo.name}
            </a>
          )}
        </h3>
        {repo.ci === 'unknown' ? null : <CiBadge state={repo.ci} href={repo.ciUrl} />}
      </div>
      {repo.description || PRESENCE_NOTE[repo.presence] ? (
        <p>{repo.description ?? PRESENCE_NOTE[repo.presence]}</p>
      ) : null}
      {repo.milestones.length > 0 ? (
        <ul aria-label="Milestones" className="flex flex-col gap-2 text-base text-muted-foreground">
          {repo.milestones.map((milestone) => (
            <li key={milestone.label} className="flex flex-col gap-1">
              <span>{milestone.label}</span>
              <span className="flex flex-wrap items-center gap-2">
                <TierGate declared={milestone.declared} effective={milestone.effective} />
                {milestone.execution ? <ExecutionBadge tag={milestone.execution} /> : null}
                {milestone.anchor && milestone.anchorHref ? (
                  <a href={milestone.anchorHref} className="link text-sm">
                    {milestone.anchor.kind === 'doi'
                      ? milestone.anchor.ref.replace('10.5281/zenodo.', 'Zenodo ')
                      : `Commit ${milestone.anchor.ref}`}
                  </a>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {facts.length > 0 || repo.releaseTag ? (
        <p className="text-base text-muted-foreground">
          {facts.join(', ')}
          {repo.releaseTag && repo.releaseUrl ? (
            <>
              {facts.length > 0 ? ', ' : ''}
              <a href={repo.releaseUrl} className="link break-all">
                {repo.releaseTag}
              </a>
            </>
          ) : null}
        </p>
      ) : null}
    </article>
  )
}
