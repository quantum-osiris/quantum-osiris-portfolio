/**
 * Client-side loopback pairing contract (C04/C05).
 *
 * The deployed portfolio never talks to an operator's machine from the server.
 * Pairing runs entirely in the visitor's browser and only succeeds when a local
 * OSIRIS node answers on 127.0.0.1 and echoes a fresh, short-lived nonce:
 *
 *   1. Browser mints a 128-bit nonce and sends it as `X-OSIRIS-Pairing-Nonce` to
 *      `GET http://127.0.0.1:8765/health`. The custom header forces a CORS
 *      preflight; the node must answer it with
 *      `Access-Control-Allow-Origin: <origin>`,
 *      `Access-Control-Allow-Headers: X-OSIRIS-Pairing-Nonce` and
 *      `Access-Control-Allow-Private-Network: true`.
 *   2. `/health` must return `{ ok: true, nonce }` with the same nonce.
 *   3. `GET /inventory` (same header) returns the sanitized receipt below, which
 *      must also echo the nonce. Anything that arrives after NONCE_TTL_MS, or
 *      without the nonce, is rejected as stale or replayed.
 *
 * Only allowlisted fields are kept from the receipt, and anything that looks like
 * a filesystem path is discarded, so a misconfigured node cannot leak local paths
 * into the page.
 *
 * Pure and dependency-injected so `node --test` can exercise it.
 */

export const NODE_BETA_API = 'http://127.0.0.1:8765'
export const NONCE_HEADER = 'X-OSIRIS-Pairing-Nonce'
export const NONCE_TTL_MS = 15_000
export const PROBE_TIMEOUT_MS = 2_500
export const INVENTORY_SCHEMA = 'osiris.inventory.v1'

export type NodeId = 'beta' | 'alpha'

export interface LoopbackService {
  id: string
  label: string
  node: NodeId
  origin: string
  healthPath: string
}

export const LOOPBACK_SERVICES: readonly LoopbackService[] = [
  { id: 'ide-api', label: 'osiris-cli IDE API', node: 'beta', origin: 'http://127.0.0.1:8765', healthPath: '/health' },
  { id: 'ollama', label: 'Ollama', node: 'beta', origin: 'http://127.0.0.1:11434', healthPath: '/api/version' },
  { id: 'edge-bridge', label: 'OSIRIS Edge Bridge', node: 'alpha', origin: 'http://127.0.0.1:8080', healthPath: '/health' },
  { id: 'nexus-ime', label: 'Termux / NEXUS IME', node: 'alpha', origin: 'http://127.0.0.1:8420', healthPath: '/health' },
]

/** `open`: answered with CORS. `reachable`: listening but not CORS-enabled for this origin. */
export type ServiceState = 'open' | 'reachable' | 'down'

export interface ServiceProbe {
  id: string
  state: ServiceState
  latencyMs: number | null
}

export interface NodeBetaInventory {
  label: string | null
  cpu: string | null
  ramGb: number | null
  wslCapGb: number | null
  gpu: string | null
  vramGb: number | null
  os: string | null
}

export interface NodeAlphaInventory {
  device: string | null
  modelNumber: string | null
  android: string | null
  transport: string | null
  connected: boolean | null
  batteryPct: number | null
  batteryFloorPct: number | null
  thermalC: number | null
  thermalLimitC: number | null
  activeModel: string | null
}

export interface InventoryReceipt {
  issuedAt: string | null
  receiptSha256: string | null
  beta: NodeBetaInventory
  alpha: NodeAlphaInventory | null
}

export interface PairingSnapshot {
  pairedAt: string
  roundTripMs: number
  nodeApiVersion: string | null
  inventory: InventoryReceipt
  services: ServiceProbe[]
}

export class PairingError extends Error {
  readonly code: 'unreachable' | 'rejected' | 'expired' | 'malformed'
  constructor(code: PairingError['code'], message: string) {
    super(message)
    this.name = 'PairingError'
    this.code = code
  }
}

export function mintNonce(random: (bytes: Uint8Array) => Uint8Array = (b) => crypto.getRandomValues(b)): string {
  const bytes = random(new Uint8Array(16))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

const PATH_LIKE = /(^[~/\\])|(^[A-Za-z]:[\\/])|(\/home\/)|(\\Users\\)|(\/Users\/)/

/** A short display string, or null when absent, oversized, or path-like. */
export function cleanText(value: unknown, max = 80): string | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  if (text === '' || text.length > max || PATH_LIKE.test(text)) return null
  return text
}

export function cleanNumber(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) return null
  return value
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}

export function verifyHealth(body: unknown, nonce: string): { apiVersion: string | null } {
  const r = record(body)
  if (!r || r.ok !== true) throw new PairingError('rejected', 'The node did not report healthy.')
  if (r.nonce !== nonce) throw new PairingError('rejected', 'The node did not echo the pairing challenge.')
  return { apiVersion: cleanText(r.api_version, 32) }
}

export function parseInventory(body: unknown, nonce: string): InventoryReceipt {
  const r = record(body)
  if (!r) throw new PairingError('malformed', 'The inventory receipt was not a JSON object.')
  if (r.schema !== INVENTORY_SCHEMA) throw new PairingError('malformed', 'The inventory receipt uses an unknown schema.')
  if (r.nonce !== nonce) throw new PairingError('rejected', 'The inventory receipt is not bound to this pairing challenge.')
  const beta = record(r.node_beta)
  if (!beta) throw new PairingError('malformed', 'The inventory receipt has no Node Beta section.')
  const alpha = record(r.node_alpha)
  const sha = typeof r.receipt_sha256 === 'string' && /^[0-9a-f]{64}$/i.test(r.receipt_sha256) ? r.receipt_sha256.toLowerCase() : null
  const issuedAt = typeof r.issued_at === 'string' && !Number.isNaN(Date.parse(r.issued_at)) ? r.issued_at : null

  return {
    issuedAt,
    receiptSha256: sha,
    beta: {
      label: cleanText(beta.label, 40),
      cpu: cleanText(beta.cpu),
      ramGb: cleanNumber(beta.ram_gb, 0, 4096),
      wslCapGb: cleanNumber(beta.wsl_cap_gb, 0, 4096),
      gpu: cleanText(beta.gpu),
      vramGb: cleanNumber(beta.vram_gb, 0, 1024),
      os: cleanText(beta.os),
    },
    alpha: alpha
      ? {
          device: cleanText(alpha.device),
          modelNumber: cleanText(alpha.model_number, 32),
          android: cleanText(alpha.android, 32),
          transport: cleanText(alpha.transport, 32),
          connected: typeof alpha.connected === 'boolean' ? alpha.connected : null,
          batteryPct: cleanNumber(alpha.battery_pct, 0, 100),
          batteryFloorPct: cleanNumber(alpha.battery_floor_pct, 0, 100),
          thermalC: cleanNumber(alpha.thermal_c, -40, 150),
          thermalLimitC: cleanNumber(alpha.thermal_limit_c, -40, 150),
          activeModel: cleanText(alpha.active_model),
        }
      : null,
  }
}

export interface PairDeps {
  fetchImpl?: typeof fetch
  now?: () => number
  nonce?: string
}

async function getJson(f: typeof fetch, url: string, nonce: string): Promise<unknown> {
  let res: Response
  try {
    res = await f(url, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      headers: { [NONCE_HEADER]: nonce },
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    })
  } catch {
    throw new PairingError('unreachable', 'No local OSIRIS node answered on 127.0.0.1:8765.')
  }
  if (!res.ok) throw new PairingError('rejected', `The local node refused the request (HTTP ${res.status}).`)
  try {
    return await res.json()
  } catch {
    throw new PairingError('malformed', 'The local node answered with something other than JSON.')
  }
}

export async function probeService(service: LoopbackService, deps: PairDeps = {}): Promise<ServiceProbe> {
  const f = deps.fetchImpl ?? fetch
  const now = deps.now ?? (() => performance.now())
  const url = `${service.origin}${service.healthPath}`
  const started = now()
  const attempt = async (mode: RequestMode) => {
    await f(url, { method: 'GET', mode, credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(PROBE_TIMEOUT_MS) })
    return Math.round(now() - started)
  }
  try {
    return { id: service.id, state: 'open', latencyMs: await attempt('cors') }
  } catch {
    try {
      return { id: service.id, state: 'reachable', latencyMs: await attempt('no-cors') }
    } catch {
      return { id: service.id, state: 'down', latencyMs: null }
    }
  }
}

/** Runs the full handshake. Throws PairingError; never returns partial or invented data. */
export async function pairWithLocalNode(deps: PairDeps = {}): Promise<PairingSnapshot> {
  const f = deps.fetchImpl ?? fetch
  const clock = deps.now ?? (() => Date.now())
  const nonce = deps.nonce ?? mintNonce()
  const issued = clock()

  const health = verifyHealth(await getJson(f, `${NODE_BETA_API}/health`, nonce), nonce)
  const inventory = parseInventory(await getJson(f, `${NODE_BETA_API}/inventory`, nonce), nonce)
  const roundTripMs = clock() - issued
  if (roundTripMs > NONCE_TTL_MS) throw new PairingError('expired', 'The pairing challenge expired before the node answered.')

  const services = await Promise.all(
    LOOPBACK_SERVICES.map((s) =>
      s.id === 'ide-api' ? Promise.resolve<ServiceProbe>({ id: s.id, state: 'open', latencyMs: roundTripMs }) : probeService(s, { fetchImpl: f }),
    ),
  )

  return {
    pairedAt: new Date(clock()).toISOString(),
    roundTripMs,
    nodeApiVersion: health.apiVersion,
    inventory,
    services,
  }
}
