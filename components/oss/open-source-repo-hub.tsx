import { Suspense } from 'react'
import { ExternalLink } from 'lucide-react'

import { AGENT_LAB_URL, GITHUB_OWNER, PLANNED_FOOTPRINT } from '@/lib/oss/catalog'
import { EVIDENCE_TIERS, EXECUTION_MEANING, EXECUTION_TAGS, TIER_MEANING } from '@/lib/oss/evidence-gate'
import { getRepoFeed } from '@/lib/oss/github-feed'
import { buildRepoViews, type RepoFeed } from '@/lib/oss/view-model'

import { ExecutionBadge, TierBadge } from './evidence-badges'
import { RepoHubBrowser } from './repo-hub-browser'

const CROSS_LINKS = [
  { label: `github.com/${GITHUB_OWNER}`, href: `https://github.com/${GITHUB_OWNER}` },
  { label: 'quantumagentlab.com', href: AGENT_LAB_URL },
  { label: 'quantum-ide', href: `https://github.com/${GITHUB_OWNER}/quantum-ide` },
]

const SOURCE_LABEL: Record<RepoFeed['source'], string> = {
  graphql: 'Live · GitHub GraphQL · cached 60 s',
  rest: 'Partial · anonymous GitHub REST · cached 15 min',
  unavailable: 'Offline · curated catalog only',
}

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
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Open Source · Contributor Hub</p>
        <Heading id="open-source-heading" className="text-xl font-semibold tracking-tight text-foreground text-balance sm:text-2xl">
          Repository map, gated by live proof
        </Heading>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Every repository in the quantum-osiris footprint, grouped by how you would contribute. Status comes from GitHub
          at request time and can only lower a milestone&apos;s evidence tier, never raise it.
        </p>
        <nav aria-label="Related sites" className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
          {CROSS_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              {link.label}
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          ))}
        </nav>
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
  const repos = buildRepoViews(feed)
  const publicCount = feed.ownerPublicCount

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 rounded-lg border border-border bg-secondary/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="text-sm text-foreground">
          {publicCount === null ? (
            <>Public repository count unavailable</>
          ) : (
            <>
              <span className="font-mono font-semibold">{publicCount}</span>
              <span className="text-muted-foreground">{` of ${PLANNED_FOOTPRINT} planned repositories are public on `}</span>
              <span className="font-mono">{GITHUB_OWNER}</span>
              {publicCount < PLANNED_FOOTPRINT && (
                <span className="text-muted-foreground">{`; ${PLANNED_FOOTPRINT - publicCount} not listed yet`}</span>
              )}
            </>
          )}
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          <span className={feed.source === 'graphql' ? 'text-success' : 'text-primary'}>{SOURCE_LABEL[feed.source]}</span>
          {` · ${formatUtc(feed.fetchedAt)}`}
        </p>
      </div>
      {feed.reason && <p className="text-xs leading-relaxed text-muted-foreground">{feed.reason}</p>}
      <RepoHubBrowser repos={repos} />
    </div>
  )
}

function EvidenceLegend() {
  return (
    <details className="group rounded-lg border border-border bg-card px-4 py-3">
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
              <dd className="text-xs leading-relaxed text-muted-foreground">{TIER_MEANING[tier]}</dd>
            </div>
          ))}
        </dl>
        <dl className="flex flex-col gap-2.5">
          {EXECUTION_TAGS.map((tag) => (
            <div key={tag} className="flex flex-col gap-1">
              <dt>
                <ExecutionBadge tag={tag} />
              </dt>
              <dd className="text-xs leading-relaxed text-muted-foreground">{EXECUTION_MEANING[tag]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  )
}

function RepoHubSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading repositories">
      <div className="h-12 animate-pulse rounded-lg bg-secondary/50" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-8 w-32 animate-pulse rounded-full bg-secondary/50" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-lg border border-border bg-card" />
        ))}
      </div>
    </div>
  )
}
