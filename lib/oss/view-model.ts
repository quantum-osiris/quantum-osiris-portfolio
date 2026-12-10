import { AGENT_LAB_URL, GITHUB_OWNER, REPO_CATALOG, repoKey, type CatalogRepo, type PersonaId } from './catalog.ts'
import { gateMilestone, headlineTier, type CiState, type EvidenceTier, type GatedMilestone } from './evidence-gate.ts'

/** Sanitized, client-safe facts for one repository. Never carries credentials. */
export interface LiveRepo {
  owner: string
  name: string
  url: string
  description: string | null
  archived: boolean
  fork: boolean
  licenseSpdx: string | null
  licenseName: string | null
  releaseTag: string | null
  releaseUrl: string | null
  goodFirstIssues: number | null
  ci: CiState
  ciUrl: string | null
  defaultBranch: string | null
  pushedAt: string | null
}

export type FeedSource = 'graphql' | 'rest' | 'unavailable'

export interface RepoFeed {
  source: FeedSource
  fetchedAt: string
  reason: string | null
  /** Public repos GitHub lists for the owner; null when the feed is unavailable. */
  ownerPublicCount: number | null
  /** Whether CI / release / issue fields were requested at all. */
  detailed: boolean
  repos: readonly LiveRepo[]
}

export type LicenseTone = 'open' | 'custom' | 'missing' | 'unknown'

export interface RepoView {
  key: string
  owner: string
  name: string
  url: string
  description: string | null
  persona: PersonaId
  presence: 'live' | 'catalog-only' | 'missing'
  archived: boolean
  fork: boolean
  ci: CiState
  ciUrl: string | null
  license: { label: string; tone: LicenseTone; title: string }
  releaseTag: string | null
  releaseUrl: string | null
  goodFirstIssues: number | null
  detailed: boolean
  headline: EvidenceTier | null
  milestones: GatedMilestone[]
  links: { clone: string; codespace: string; agentLab: string; issues: string }
}

export function describeLicense(spdx: string | null, name: string | null, known: boolean): RepoView['license'] {
  if (!known) return { label: 'License ?', tone: 'unknown', title: 'License not fetched.' }
  if (!spdx || spdx === 'NONE') {
    return { label: 'No license', tone: 'missing', title: 'No LICENSE file detected. Reuse is not granted until one is added.' }
  }
  if (spdx === 'NOASSERTION') {
    return {
      label: 'Dual / custom',
      tone: 'custom',
      title: 'GitHub reports NOASSERTION: the LICENSE file is not a single SPDX license. Read it before reuse.',
    }
  }
  return { label: spdx, tone: 'open', title: name ?? spdx }
}

function linksFor(owner: string, name: string, url: string): RepoView['links'] {
  const full = `${owner}/${name}`
  return {
    clone: `git clone ${url}.git`,
    codespace: `https://codespaces.new/${full}`,
    agentLab: `${AGENT_LAB_URL}/ide-platform/editor?repo=${encodeURIComponent(full)}`,
    issues: `${url}/issues?q=${encodeURIComponent('is:open is:issue label:"good first issue"')}`,
  }
}

function build(catalog: CatalogRepo | null, live: LiveRepo | null, feed: RepoFeed): RepoView {
  const owner = live?.owner ?? catalog!.owner
  const name = live?.name ?? catalog!.name
  const url = live?.url ?? `https://github.com/${owner}/${name}`
  const ci: CiState = live && feed.detailed ? live.ci : 'unknown'
  const milestones = (catalog?.milestones ?? []).map((claim) => gateMilestone(claim, ci, url))
  const presence: RepoView['presence'] = live ? 'live' : feed.source === 'unavailable' ? 'catalog-only' : 'missing'

  return {
    key: repoKey(owner, name),
    owner,
    name,
    url,
    description: live?.description ?? null,
    persona: catalog?.persona ?? 'unclassified',
    presence,
    archived: live?.archived ?? false,
    fork: live?.fork ?? false,
    ci,
    ciUrl: live?.ciUrl ?? null,
    license: describeLicense(live?.licenseSpdx ?? null, live?.licenseName ?? null, live !== null),
    releaseTag: feed.detailed ? (live?.releaseTag ?? null) : null,
    releaseUrl: feed.detailed ? (live?.releaseUrl ?? null) : null,
    goodFirstIssues: feed.detailed ? (live?.goodFirstIssues ?? null) : null,
    detailed: feed.detailed && live !== null,
    headline: headlineTier(milestones),
    milestones,
    links: linksFor(owner, name, url),
  }
}

/** Catalog order first, then any live repo the catalog has not classified yet. */
export function buildRepoViews(feed: RepoFeed): RepoView[] {
  const liveByKey = new Map(feed.repos.map((repo) => [repoKey(repo.owner, repo.name), repo]))
  const views = REPO_CATALOG.map((entry) => {
    const key = repoKey(entry.owner, entry.name)
    const live = liveByKey.get(key) ?? null
    liveByKey.delete(key)
    return build(entry, live, feed)
  })
  const unclassified = [...liveByKey.values()]
    .filter((repo) => repo.owner.toLowerCase() === GITHUB_OWNER)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((repo) => build(null, repo, feed))
  return [...views, ...unclassified]
}
