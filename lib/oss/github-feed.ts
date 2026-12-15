import 'server-only'

import { GITHUB_OWNER, REPO_CATALOG } from './catalog'
import { deriveCiState, type CheckSuiteSignal } from './evidence-gate'
import type { LiveRepo, RepoFeed } from './view-model'

/** With a token: one GraphQL call per minute (60/h against a 5,000/h budget). */
const AUTHENTICATED_REVALIDATE_SECONDS = 60
/** Without a token: two REST calls per 15 minutes (8/h against the 60/h anonymous budget). */
const ANONYMOUS_REVALIDATE_SECONDS = 900
const TIMEOUT_MS = 8000
const FEED_TAG = 'oss-repo-feed'

const NAME = /^[A-Za-z0-9_.-]{1,100}$/
const GITHUB_URL = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+(\/[A-Za-z0-9_.\-/]*)?$/

function safeUrl(value: unknown): string | null {
  return typeof value === 'string' && GITHUB_URL.test(value) ? value : null
}

function safeText(value: unknown, max = 300): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length === 0 ? null : trimmed.slice(0, max)
}

function safeCount(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null
}

const externalRepos = REPO_CATALOG.filter((repo) => repo.owner !== GITHUB_OWNER)

const REPO_FIELDS = `
  name url description isArchived isFork pushedAt
  owner { login }
  licenseInfo { spdxId name }
  latestRelease { tagName url }
  goodFirst: issues(states: OPEN, labels: ["good first issue"]) { totalCount }
  defaultBranchRef {
    name
    target {
      ... on Commit {
        checkSuites(first: 25) {
          nodes { status conclusion workflowRun { url } }
        }
      }
    }
  }
`

function buildQuery(): string {
  for (const repo of [{ owner: GITHUB_OWNER, name: 'x' }, ...externalRepos]) {
    if (!NAME.test(repo.owner) || !NAME.test(repo.name)) throw new Error(`Unsafe repository name ${repo.owner}/${repo.name}`)
  }
  const ownerRepos = `repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: { field: NAME, direction: ASC }) { totalCount nodes { ...Repo } }`
  const externals = externalRepos
    .map((repo, index) => `ext${index}: repository(owner: "${repo.owner}", name: "${repo.name}") { ...Repo }`)
    .join('\n')
  return `query {
    owner: repositoryOwner(login: "${GITHUB_OWNER}") {
      ... on User { ${ownerRepos} }
      ... on Organization { ${ownerRepos} }
    }
    ${externals}
  }
  fragment Repo on Repository { ${REPO_FIELDS} }`
}

interface GraphRepo {
  name?: unknown
  url?: unknown
  description?: unknown
  isArchived?: unknown
  isFork?: unknown
  pushedAt?: unknown
  owner?: { login?: unknown } | null
  licenseInfo?: { spdxId?: unknown; name?: unknown } | null
  latestRelease?: { tagName?: unknown; url?: unknown } | null
  goodFirst?: { totalCount?: unknown } | null
  defaultBranchRef?: {
    name?: unknown
    target?: { checkSuites?: { nodes?: Array<{ status?: unknown; conclusion?: unknown; workflowRun?: { url?: unknown } | null } | null> } } | null
  } | null
}

function fromGraph(node: GraphRepo | null | undefined): LiveRepo | null {
  if (!node) return null
  const owner = safeText(node.owner?.login, 100)
  const name = safeText(node.name, 100)
  const url = safeUrl(node.url)
  if (!owner || !name || !url) return null

  const rawSuites = node.defaultBranchRef?.target?.checkSuites?.nodes
  const actions = Array.isArray(rawSuites) ? rawSuites.filter((suite) => suite && suite.workflowRun) : null
  const signals: CheckSuiteSignal[] | null = actions
    ? actions.map((suite) => ({
        status: typeof suite!.status === 'string' ? suite!.status : null,
        conclusion: typeof suite!.conclusion === 'string' ? suite!.conclusion : null,
      }))
    : null
  const ci = node.defaultBranchRef ? deriveCiState(signals) : 'none'
  const failing = actions?.find((suite) => suite!.conclusion && suite!.conclusion !== 'SUCCESS') ?? actions?.[0]

  return {
    owner,
    name,
    url,
    description: safeText(node.description),
    archived: node.isArchived === true,
    fork: node.isFork === true,
    licenseSpdx: safeText(node.licenseInfo?.spdxId, 64),
    licenseName: safeText(node.licenseInfo?.name, 120),
    releaseTag: safeText(node.latestRelease?.tagName, 64),
    releaseUrl: safeUrl(node.latestRelease?.url),
    goodFirstIssues: safeCount(node.goodFirst?.totalCount),
    ci,
    ciUrl: safeUrl(failing?.workflowRun?.url) ?? (ci === 'none' ? null : `${url}/actions`),
    defaultBranch: safeText(node.defaultBranchRef?.name, 100),
    pushedAt: safeText(node.pushedAt, 40),
  }
}

async function fetchGraphql(token: string): Promise<RepoFeed> {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'quantum-osiris-portfolio',
    },
    body: JSON.stringify({ query: buildQuery() }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: AUTHENTICATED_REVALIDATE_SECONDS, tags: [FEED_TAG] },
  })
  if (!response.ok) throw new Error(`GitHub GraphQL responded ${response.status}`)

  const payload = (await response.json()) as {
    data?: Record<string, unknown> & { owner?: { totalCount?: unknown; repositories?: { totalCount?: unknown; nodes?: GraphRepo[] } } | null }
    errors?: unknown[]
  }
  const ownerRepos = payload.data?.owner?.repositories
  if (!ownerRepos) throw new Error('GitHub GraphQL returned no repositories for the owner')

  const repos = (ownerRepos.nodes ?? []).map(fromGraph)
  externalRepos.forEach((_, index) => repos.push(fromGraph(payload.data?.[`ext${index}`] as GraphRepo | null)))

  return {
    source: 'graphql',
    fetchedAt: new Date().toISOString(),
    reason: Array.isArray(payload.errors) && payload.errors.length > 0 ? 'Some repositories could not be resolved.' : null,
    ownerPublicCount: safeCount(ownerRepos.totalCount),
    detailed: true,
    repos: repos.filter((repo): repo is LiveRepo => repo !== null),
  }
}

interface RestRepo {
  name?: unknown
  html_url?: unknown
  description?: unknown
  archived?: unknown
  fork?: unknown
  private?: unknown
  pushed_at?: unknown
  default_branch?: unknown
  owner?: { login?: unknown }
  license?: { spdx_id?: unknown; name?: unknown } | null
}

function fromRest(repo: RestRepo): LiveRepo | null {
  if (repo.private === true) return null
  const owner = safeText(repo.owner?.login, 100)
  const name = safeText(repo.name, 100)
  const url = safeUrl(repo.html_url)
  if (!owner || !name || !url) return null
  return {
    owner,
    name,
    url,
    description: safeText(repo.description),
    archived: repo.archived === true,
    fork: repo.fork === true,
    licenseSpdx: safeText(repo.license?.spdx_id, 64),
    licenseName: safeText(repo.license?.name, 120),
    releaseTag: null,
    releaseUrl: null,
    goodFirstIssues: null,
    ci: 'unknown',
    ciUrl: null,
    defaultBranch: safeText(repo.default_branch, 100),
    pushedAt: safeText(repo.pushed_at, 40),
  }
}

async function fetchRest(path: string): Promise<unknown> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'quantum-osiris-portfolio' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: ANONYMOUS_REVALIDATE_SECONDS, tags: [FEED_TAG] },
  })
  if (!response.ok) throw new Error(`GitHub REST ${path} responded ${response.status}`)
  return response.json()
}

async function fetchAnonymous(): Promise<RepoFeed> {
  const list = await fetchRest(`/users/${GITHUB_OWNER}/repos?per_page=100&type=owner&sort=full_name`)
  if (!Array.isArray(list)) throw new Error('GitHub REST returned an unexpected repository list')
  const repos = (list as RestRepo[]).map(fromRest)
  const externals = await Promise.allSettled(externalRepos.map((repo) => fetchRest(`/repos/${repo.owner}/${repo.name}`)))
  for (const result of externals) if (result.status === 'fulfilled') repos.push(fromRest(result.value as RestRepo))

  const owned = repos.filter((repo) => repo?.owner.toLowerCase() === GITHUB_OWNER)
  return {
    source: 'rest',
    fetchedAt: new Date().toISOString(),
    reason: 'No GitHub read token is configured, so CI, releases and issue counts are not fetched.',
    ownerPublicCount: list.length < 100 ? owned.length : null,
    detailed: false,
    repos: repos.filter((repo): repo is LiveRepo => repo !== null),
  }
}

/** Server-only GitHub snapshot. The token is read here and never leaves this module. */
export async function getRepoFeed(): Promise<RepoFeed> {
  const token = (process.env.GITHUB_TOKEN ?? process.env.GITHUB_ACCESS_TOKEN)?.trim()
  try {
    return token ? await fetchGraphql(token) : await fetchAnonymous()
  } catch (error) {
    console.error('[oss-repo-feed]', error instanceof Error ? error.message : error)
    return {
      source: 'unavailable',
      fetchedAt: new Date().toISOString(),
      reason: 'The GitHub feed could not be reached. Showing the curated catalog only; no live status is implied.',
      ownerPublicCount: null,
      detailed: false,
      repos: [],
    }
  }
}
