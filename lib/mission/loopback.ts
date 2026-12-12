/**
 * Opt-in loopback telemetry state machine for Workstation Mission Control.
 *
 * Defaults strictly to Static Evaluator Mode with zero network probes on mount or
 * page load. Only an explicit operator action (`probeLocalLoopbackNode`) contacts
 * http://127.0.0.1:8788 (/healthz and /v1/manifest).
 */

import { summarizePortfolioKpis } from '../portfolio-data.ts'

export const LOOPBACK_HOST = '127.0.0.1:8788'
export const LOOPBACK_BASE_URL = `http://${LOOPBACK_HOST}`
export const WORKER_LOOPBACK_HOST = '127.0.0.1:8790'
export const LOOPBACK_PROBE_TIMEOUT_MS = 2500

export const STATIC_MODE_PILL = 'MODE: STATIC EVALUATOR ARCHIVE · VERIFIED'
export const CONNECTING_MODE_PILL = `MODE: CONNECTING · ${LOOPBACK_HOST}`
export const LIVE_MODE_PILL = `MODE: LIVE LOCAL NODE · ${LOOPBACK_HOST}`

export const PNA_FALLBACK_DIAGNOSTIC =
  "Local loopback daemon not detected on 127.0.0.1:8788 (or blocked by browser Private Network Access). Start 'osiris serve --workbench --port 8788' on Node Beta, or continue in Static Evaluator Mode."

export const AUTH_401_DIAGNOSTIC =
  'Local loopback daemon on 127.0.0.1:8788 returned HTTP 401. Enter an optional bearer pairing token to authenticate, or continue in Static Evaluator Mode.'

export type LoopbackMode = 'static' | 'connecting' | 'live'

export interface LoopbackNodeManifest {
  schema?: string
  service?: string
  version?: string
  runtimeMode?: string
  runtime_mode?: string
  canonicalRepos?: number
  canonical_repositories?: number
  dnalangVersion?: string
  dnalang_version?: string
  campaigns?: number
  qpuShots?: number
  qpu_shots?: number
  nodeBetaStatus?: string
  node_beta_status?: string
  nodeAlphaStatus?: string
  node_alpha_status?: string
  nodes?: {
    beta?: Record<string, unknown>
    alpha?: Record<string, unknown>
  }
  [key: string]: unknown
}

export interface LoopbackConnectionState {
  mode: LoopbackMode
  statusPill: string
  manifest: LoopbackNodeManifest | null
  diagnostic: string | null
  requiresToken: boolean
}

export interface TelemetryCardModel {
  id: 'canonical-repos' | 'runtime-mode' | 'dnalang-compiler' | 'qpu-corpus'
  label: string
  value: string
  detail: string
  sourceBadge: 'MANIFEST' | 'LIVE'
}

export function createInitialLoopbackState(): LoopbackConnectionState {
  return {
    mode: 'static',
    statusPill: STATIC_MODE_PILL,
    manifest: null,
    diagnostic: null,
    requiresToken: false,
  }
}

export function disconnectLoopbackState(): LoopbackConnectionState {
  return createInitialLoopbackState()
}

function finiteCount(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.trunc(value) : null
}

function nonEmptyText(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

export function buildMissionTelemetryCards(state: LoopbackConnectionState): TelemetryCardModel[] {
  const kpis = summarizePortfolioKpis()
  const isLive = state.mode === 'live' && state.manifest !== null
  const manifest = state.manifest

  const liveRepoCount = isLive ? finiteCount(manifest?.canonicalRepos ?? manifest?.canonical_repositories) : null
  const liveService = isLive ? nonEmptyText(manifest?.service) : null
  const liveVersion = isLive ? nonEmptyText(manifest?.version) : null
  const liveRuntimeMode = isLive ? nonEmptyText(manifest?.runtimeMode ?? manifest?.runtime_mode) : null
  const liveDnalangVersion = isLive ? nonEmptyText(manifest?.dnalangVersion ?? manifest?.dnalang_version) : null
  const liveShots = isLive ? finiteCount(manifest?.qpuShots ?? manifest?.qpu_shots) : null

  return [
    {
      id: 'canonical-repos',
      label: 'Canonical Repositories',
      value:
        liveRepoCount !== null
          ? `LIVE · ${liveRepoCount} active repos`
          : `VERIFIED · ${kpis.canonicalRepoCount} active repos`,
      detail: 'github.com/quantum-osiris & specialized workbenches',
      sourceBadge: liveRepoCount !== null ? 'LIVE' : 'MANIFEST',
    },
    {
      id: 'runtime-mode',
      label: 'OSIRIS Runtime Mode',
      value: isLive
        ? `LIVE DAEMON · ${liveRuntimeMode ?? `${liveService ?? 'osiris-workbench'}${liveVersion ? ` v${liveVersion.replace(/^v/, '')}` : ''} (L0–L8)`}`
        : 'STATIC SNAPSHOT · L0–L8 Governed',
      detail: isLive
        ? `Paired opt-in loopback active on ${LOOPBACK_HOST}`
        : `Opt-in loopback on ${LOOPBACK_HOST} inactive`,
      sourceBadge: isLive ? 'LIVE' : 'MANIFEST',
    },
    {
      id: 'dnalang-compiler',
      label: 'DNA-Lang Compiler',
      value:
        liveDnalangVersion !== null
          ? `LIVE · dnalang-core v${liveDnalangVersion.replace(/^v/, '')}`
          : 'VERIFIED · dnalang-core v0.4.0',
      detail: 'DOI 10.5281/zenodo.23254242 · 20k differential tests',
      sourceBadge: liveDnalangVersion !== null ? 'LIVE' : 'MANIFEST',
    },
    {
      id: 'qpu-corpus',
      label: 'Preregistered QPU Corpus',
      value:
        liveShots !== null
          ? `LIVE · ${liveShots.toLocaleString('en-US')} itemized shots`
          : `VERIFIED · ${kpis.itemizedQpuCorpusFloorShots.toLocaleString('en-US')}+ itemized shots`,
      detail: 'Heron r2 + 59-job qdecode wire corpus',
      sourceBadge: liveShots !== null ? 'LIVE' : 'MANIFEST',
    },
  ]
}

export function summarizeLiveManifestFields(manifest: LoopbackNodeManifest): { label: string; value: string }[] {
  const candidates: [string, unknown][] = [
    ['schema', manifest.schema],
    ['service', manifest.service],
    ['version', manifest.version],
    ['canonical repos', manifest.canonicalRepos ?? manifest.canonical_repositories],
    ['campaigns', manifest.campaigns],
    ['qpu shots', manifest.qpuShots ?? manifest.qpu_shots],
  ]
  return candidates
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([label, value]) => ({
      label,
      value: typeof value === 'number' ? value.toLocaleString('en-US') : String(value),
    }))
}

export interface LoopbackProbeOptions {
  baseUrl?: string
  token?: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
}

/**
 * Explicitly probes `/healthz` and `/v1/manifest` on `127.0.0.1:8788`.
 * Never leaks raw `TypeError: fetch failed` messages when unreachable or blocked by
 * Chrome Private Network Access (PNA) / CORS.
 */
export async function probeLocalLoopbackNode(options: LoopbackProbeOptions = {}): Promise<LoopbackConnectionState> {
  const fetchFn = options.fetchImpl ?? globalThis.fetch
  if (typeof fetchFn !== 'function') {
    return {
      mode: 'static',
      statusPill: STATIC_MODE_PILL,
      manifest: null,
      diagnostic: PNA_FALLBACK_DIAGNOSTIC,
      requiresToken: false,
    }
  }

  const base = (options.baseUrl ?? LOOPBACK_BASE_URL).replace(/\/+$/, '')
  const timeoutMs = options.timeoutMs ?? LOOPBACK_PROBE_TIMEOUT_MS
  const trimmedToken = (options.token ?? '').trim()

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  const headers: Record<string, string> | undefined = trimmedToken
    ? { Authorization: `Bearer ${trimmedToken}` }
    : undefined

  const requestInit: RequestInit = {
    method: 'GET',
    mode: 'cors',
    credentials: 'omit',
    cache: 'no-store',
    signal: controller.signal,
    ...(headers ? { headers } : {}),
  }

  try {
    const healthRes = await fetchFn(`${base}/healthz`, requestInit)
    if (healthRes.status === 401) {
      return {
        mode: 'static',
        statusPill: STATIC_MODE_PILL,
        manifest: null,
        diagnostic: AUTH_401_DIAGNOSTIC,
        requiresToken: true,
      }
    }
    if (!healthRes.ok) {
      return {
        mode: 'static',
        statusPill: STATIC_MODE_PILL,
        manifest: null,
        diagnostic: PNA_FALLBACK_DIAGNOSTIC,
        requiresToken: Boolean(trimmedToken),
      }
    }

    const manifestRes = await fetchFn(`${base}/v1/manifest`, requestInit)
    if (manifestRes.status === 401) {
      return {
        mode: 'static',
        statusPill: STATIC_MODE_PILL,
        manifest: null,
        diagnostic: AUTH_401_DIAGNOSTIC,
        requiresToken: true,
      }
    }
    if (!manifestRes.ok) {
      return {
        mode: 'static',
        statusPill: STATIC_MODE_PILL,
        manifest: null,
        diagnostic: PNA_FALLBACK_DIAGNOSTIC,
        requiresToken: Boolean(trimmedToken),
      }
    }

    const parsed: unknown = await manifestRes.json()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        mode: 'static',
        statusPill: STATIC_MODE_PILL,
        manifest: null,
        diagnostic: PNA_FALLBACK_DIAGNOSTIC,
        requiresToken: Boolean(trimmedToken),
      }
    }

    return {
      mode: 'live',
      statusPill: LIVE_MODE_PILL,
      manifest: parsed as LoopbackNodeManifest,
      diagnostic: null,
      requiresToken: false,
    }
  } catch {
    return {
      mode: 'static',
      statusPill: STATIC_MODE_PILL,
      manifest: null,
      diagnostic: PNA_FALLBACK_DIAGNOSTIC,
      requiresToken: Boolean(trimmedToken),
    }
  } finally {
    clearTimeout(timer)
  }
}
