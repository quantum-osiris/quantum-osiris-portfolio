/**
 * Live, read-only status aggregation for the portfolio "live view".
 *
 * Every section is independently availability-gated: if a source is down or
 * unconfigured, that section reports available:false — the route never
 * fabricates status. Nothing here executes anything; git calls are read-only
 * (`remote get-url`, `rev-parse`, `status --porcelain`), daemon calls are GETs
 * to a loopback OSIRIS IDE API, and dnalang facts are read from disk.
 *
 * Pure and dependency-injected so `node --test` can exercise it without Next.
 */
import { execFile } from "node:child_process"
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

export interface LiveSection<T> {
  available: boolean
  detail?: T
  reason?: string
}

export interface RepoInfo {
  dir: string
  name: string
  remote: string | null
  branch: string | null
  head: string | null
  dirty: number
}

export interface OsirisLive {
  baseUrl: string
  apiVersion: string | null
  contractSha256: string | null
  receipts: { chainValid: boolean | null; count: number | null }
  claims: unknown
  agentTasks: unknown
}

export interface DnalangLive {
  dir: string
  version: string | null
  examples: string[]
}

export interface LiveStatus {
  generatedAt: string
  host: string
  repos: LiveSection<RepoInfo[]>
  osiris: LiveSection<OsirisLive>
  dnalang: LiveSection<DnalangLive>
  runs: LiveSection<{ dir: string; count: number }>
}

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url))
const SIBLING_ORG_DIR = path.resolve(MODULE_DIR, "../../..")
const LEGACY_SCAN_DIR = "/home/osiris/osiris-assessment/work"

export const DEFAULT_SCAN_DIR = existsSync(path.join(SIBLING_ORG_DIR, "dnalang-core"))
  ? SIBLING_ORG_DIR
  : LEGACY_SCAN_DIR
export const DEFAULT_DNALANG_DIR = path.join(DEFAULT_SCAN_DIR, "dnalang-core")
export const DEFAULT_OSIRIS_BASE = "http://127.0.0.1:8765"
export const MAX_REPOS = 25

function git(dir: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      "git",
      ["-C", dir, ...args],
      { timeout: 3000, maxBuffer: 256 * 1024 },
      (err, stdout) => (err ? reject(err) : resolve(String(stdout).trim())),
    )
  })
}

export async function scanRepos(scanDir: string): Promise<RepoInfo[]> {
  if (!existsSync(scanDir)) throw new Error(`scan dir missing: ${scanDir}`)
  const out: RepoInfo[] = []
  for (const entry of readdirSync(scanDir).slice(0, MAX_REPOS)) {
    const dir = path.join(scanDir, entry)
    try {
      if (!statSync(path.join(dir, ".git")).isDirectory()) continue
    } catch {
      continue
    }
    const safe = async (args: string[]): Promise<string | null> => {
      try {
        return await git(dir, args)
      } catch {
        return null
      }
    }
    const remote =
      (await safe(["remote", "get-url", "origin"])) ??
      (await safe(["remote", "get-url", "canonical"])) ??
      (await safe(["remote", "get-url", "github"]))
    const branch = await safe(["rev-parse", "--abbrev-ref", "HEAD"])
    const head = await safe(["rev-parse", "--short", "HEAD"])
    const status = await safe(["status", "--porcelain"])
    out.push({ dir, name: entry, remote, branch, head, dirty: status ? status.split("\n").filter(Boolean).length : 0 })
  }
  return out
}

export interface DaemonDeps {
  fetchImpl?: typeof fetch
  token?: string | null
}

export async function queryOsiris(baseUrl: string, deps: DaemonDeps = {}): Promise<OsirisLive> {
  const f = deps.fetchImpl ?? fetch
  const base = baseUrl.replace(/\/+$/, "")
  const headers: Record<string, string> = {}
  if (deps.token) headers["X-OSIRIS-Token"] = deps.token
  const get = async (p: string) => {
    const res = await f(`${base}${p}`, { headers, signal: AbortSignal.timeout(4000) })
    if (!res.ok) throw new Error(`GET ${p} → ${res.status}`)
    return res.json()
  }
  const meta = (await get("/api/v1/meta")) as Record<string, unknown>
  const receipts = (await get("/api/v1/governance/receipts")) as Record<string, unknown>
  const slice = (receipts?.slice ?? {}) as Record<string, unknown>
  let claims: unknown = null
  let agentTasks: unknown = null
  try {
    claims = await get("/api/v1/research/claims")
  } catch {
    claims = null
  }
  try {
    agentTasks = await get("/api/v1/agents/tasks")
  } catch {
    agentTasks = null
  }
  return {
    baseUrl: base,
    apiVersion: typeof meta.api_version === "string" ? meta.api_version : null,
    contractSha256: typeof meta.contract_sha256 === "string" ? meta.contract_sha256 : null,
    receipts: { chainValid: slice.chain_valid === true ? true : slice.chain_valid === false ? false : null, count: typeof slice.count === "number" ? slice.count : null },
    claims,
    agentTasks,
  }
}

export function readDnalang(dir: string): DnalangLive {
  if (!existsSync(dir)) throw new Error(`dnalang dir missing: ${dir}`)
  let version: string | null = null
  try {
    const pyproject = readFileSync(path.join(dir, "pyproject.toml"), "utf8")
    const m = pyproject.match(/^version\s*=\s*"([^"]+)"/m)
    version = m ? m[1] : null
  } catch {
    version = null
  }
  let examples: string[] = []
  try {
    examples = readdirSync(path.join(dir, "examples")).filter((f) => f.endsWith(".dna")).sort()
  } catch {
    examples = []
  }
  return { dir, version, examples }
}

export function countRuns(runsDir: string): number {
  try {
    return readdirSync(runsDir).filter((f) => statSync(path.join(runsDir, f)).isDirectory()).length
  } catch {
    return 0
  }
}

export function defaultToken(): string | null {
  if (process.env.OSIRIS_API_SESSION_TOKEN) return process.env.OSIRIS_API_SESSION_TOKEN
  try {
    return readFileSync(path.join(os.homedir(), ".osiris", "ide_session.token"), "utf8").trim() || null
  } catch {
    return null
  }
}

export async function collectLiveStatus(opts: {
  scanDir?: string
  dnalangDir?: string
  osirisBase?: string
  runsDir?: string
  fetchImpl?: typeof fetch
  token?: string | null
  now?: () => string
}): Promise<LiveStatus> {
  const now = opts.now ?? (() => new Date().toISOString())
  const section = async <T>(fn: () => T | Promise<T>): Promise<LiveSection<T>> => {
    try {
      return { available: true, detail: await fn() }
    } catch (err) {
      return { available: false, reason: err instanceof Error ? err.message : "unavailable" }
    }
  }
  const [repos, osiris, dnalang, runs] = await Promise.all([
    section(() => scanRepos(opts.scanDir ?? process.env.PORTFOLIO_SCAN_DIR ?? DEFAULT_SCAN_DIR)),
    section(() => queryOsiris(opts.osirisBase ?? process.env.OSIRIS_API_BASE_URL ?? DEFAULT_OSIRIS_BASE, { fetchImpl: opts.fetchImpl, token: opts.token === undefined ? defaultToken() : opts.token })),
    section(() => readDnalang(opts.dnalangDir ?? process.env.PORTFOLIO_DNALANG_DIR ?? DEFAULT_DNALANG_DIR)),
    section(() => ({ dir: opts.runsDir ?? path.join(os.homedir(), ".osiris", "runs"), count: countRuns(opts.runsDir ?? path.join(os.homedir(), ".osiris", "runs")) })),
  ])
  return { generatedAt: now(), host: os.hostname(), repos, osiris, dnalang, runs }
}
