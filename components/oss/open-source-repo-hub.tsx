import { Suspense } from 'react'

import { GITHUB_OWNER } from '@/lib/oss/catalog'
import { EVIDENCE_TIERS, EXECUTION_MEANING, EXECUTION_TAGS, TIER_MEANING } from '@/lib/oss/evidence-gate'
import { getRepoFeed } from '@/lib/oss/github-feed'
import { buildRepoViews } from '@/lib/oss/view-model'

import { ExecutionBadge, TierBadge } from './evidence-badges'
import { RepoHubBrowser } from './repo-hub-browser'

function formatUtc(iso: string): string {
  return new Date(iso).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
}

/**
 * Self-contained "Open-Source & Repo Map" section. Drop it into any server-rendered
 * parent (for example a tab panel); GitHub is only contacted on the server.
 */
export function OpenSourceRepoHub({ headingLevel = 'h2' }: { headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel
  return (
    <section id="open-source" aria-labelledby="open-source-heading" className="scroll-mt-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Heading id="open-source-heading" className="section-title">
          Repositories
        </Heading>
        <p className="measure text-muted-foreground">
          Each milestone carries a label for how well it is evidenced. The label drops when a
          check on GitHub fails or cannot be read. Nothing raises it automatically.
        </p>
      </div>

      <EvidenceLegend />

      <Suspense fallback={<RepoHubSkeleton />}>
        <RepoHubLive />
      </Suspense>
    </section>
  )
}

async function RepoHubLive() {
  const feed = await getRepoFeed()
  // Forks and repositories nobody has described here yet are left to GitHub's own list.
  const repos = buildRepoViews(feed).filter((repo) => repo.persona !== 'unclassified')

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted-foreground">
        {feed.source === 'unavailable'
          ? 'GitHub could not be reached, so only the repository names and milestones are shown.'
          : `Read from GitHub on ${formatUtc(feed.fetchedAt)}.`}{' '}
        <a href={`https://github.com/${GITHUB_OWNER}?tab=repositories`} className="link">
          {feed.ownerPublicCount === null ? 'See the list on GitHub' : `See all ${feed.ownerPublicCount} on GitHub`}
        </a>
      </p>
      <RepoHubBrowser repos={repos} />
    </div>
  )
}

function EvidenceLegend() {
  return (
    <details className="group">
      <summary className="cursor-pointer select-none text-sm font-medium text-foreground marker:text-muted-foreground">
        How evidence tiers and execution tags are assigned
      </summary>
      <div className="grid gap-6 pt-4 md:grid-cols-2">
        <dl className="flex flex-col gap-2.5">
          {EVIDENCE_TIERS.map((tier) => (
            <div key={tier} className="flex flex-col gap-1">
              <dt>
                <TierBadge tier={tier} />
              </dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">{TIER_MEANING[tier]}</dd>
            </div>
          ))}
        </dl>
        <dl className="flex flex-col gap-2.5">
          {EXECUTION_TAGS.map((tag) => (
            <div key={tag} className="flex flex-col gap-1">
              <dt>
                <ExecutionBadge tag={tag} />
              </dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">{EXECUTION_MEANING[tag]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  )
}

function RepoHubSkeleton() {
  return <p className="text-muted-foreground">Loading the list from GitHub.</p>
}
